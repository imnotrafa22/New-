
import React from 'react';
import { X, Calendar, CheckCircle2 } from 'lucide-react';

interface RenewalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (months: number) => void;
  clientName?: string;
  serviceName?: string;
}

export const RenewalModal: React.FC<RenewalModalProps> = ({ 
  isOpen, onClose, onConfirm, clientName, serviceName 
}) => {
  if (!isOpen) return null;

  const options = [
    { label: '1 Mes', value: 1 },
    { label: '2 Meses', value: 2 },
    { label: '3 Meses', value: 3 },
    { label: '6 Meses', value: 6 },
    { label: '1 Año', value: 12 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Calendar size={20} className="text-indigo-600" />
            Renovar Suscripción
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-5">
           {clientName && (
             <div className="mb-4 text-sm text-center text-slate-600">
               Renovando a <span className="font-bold text-slate-800">{clientName}</span><br/>
               <span className="text-xs text-slate-500">{serviceName}</span>
             </div>
           )}

           <div className="grid grid-cols-2 gap-3">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onConfirm(opt.value)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all hover:shadow-md ${opt.value === 1 ? 'col-span-2 bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-slate-50'}`}
                >
                  <span className="font-bold text-lg">{opt.label}</span>
                  <span className="text-xs opacity-75">Extender servicio</span>
                </button>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};
