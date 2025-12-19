
import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Send, Check, X } from 'lucide-react';
import { Sale } from '../types';
import { generateRenewalMessage } from '../services/gemini';

interface AssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: Sale;
  daysRemaining: number;
  onMessageSent?: () => void;
}

export const AssistantModal: React.FC<AssistantModalProps> = ({ isOpen, onClose, sale, daysRemaining, onMessageSent }) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && sale) {
      setLoading(true);
      generateRenewalMessage(sale, daysRemaining).then((text) => {
        setMessage(text);
        setLoading(false);
      });
    }
  }, [isOpen, sale, daysRemaining]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
     if (onMessageSent) {
        onMessageSent();
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-purple-100">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-yellow-300 animate-pulse" />
            <h2 className="font-semibold">Asistente IA</h2>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white/20 p-1 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-slate-500 mb-4">
            Generando mensaje para <span className="font-semibold text-slate-800">{sale.customerName}</span> sobre su suscripción de {sale.service}.
          </p>

          <div className="relative">
            {loading ? (
              <div className="h-40 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                 <div className="flex flex-col items-center gap-2 text-slate-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <span className="text-xs">Redactando mensaje...</span>
                 </div>
              </div>
            ) : (
              <textarea
                className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            )}
            
            {!loading && (
              <button 
                onClick={handleCopy}
                className="absolute bottom-3 right-3 p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                title="Copiar"
              >
                {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
              </button>
            )}
          </div>

          <div className="mt-6 flex gap-3">
             <a 
               href={`https://wa.me/${sale.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`}
               target="_blank"
               rel="noopener noreferrer"
               onClick={handleSend}
               className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                 loading 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 shadow-md shadow-green-100'
               }`}
             >
               <Send size={18} />
               Enviar por WhatsApp
             </a>
          </div>
        </div>
      </div>
    </div>
  );
};
