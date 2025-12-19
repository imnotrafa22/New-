
import React, { useState, useEffect } from 'react';
import { X, Save, User, FileText } from 'lucide-react';
import { Client } from '../types';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: Omit<Client, 'id' | 'createdAt'> | Client) => void;
  initialData?: Client;
}

export const ClientModal: React.FC<ClientModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email || '',
        phone: initialData.phone,
        notes: initialData.notes || ''
      });
    } else {
      setFormData({ name: '', email: '', phone: '', notes: '' });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (initialData) {
       onSave({ ...initialData, ...formData });
    } else {
       onSave(formData);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
             <User className="text-indigo-600" size={20} />
             <h2 className="text-lg font-semibold text-slate-800">
               {initialData ? 'Editar Cliente' : 'Nuevo Cliente'}
             </h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo</label>
            <input
              required
              type="text"
              placeholder="Ej: María González"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp / Teléfono</label>
               <input
                 required
                 type="tel"
                 placeholder="Ej: 555-123-4567"
                 className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.phone}
                 onChange={e => setFormData({...formData, phone: e.target.value})}
               />
             </div>
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Email (Opcional)</label>
               <input
                 type="email"
                 placeholder="cliente@email.com"
                 className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                 value={formData.email}
                 onChange={e => setFormData({...formData, email: e.target.value})}
               />
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <FileText size={16} className="text-slate-400" />
                Notas / Observaciones
             </label>
             <textarea
               className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-28 text-sm bg-slate-50"
               placeholder="Escribe aquí cualquier detalle importante sobre el cliente (preferencias, recordatorios, etc)..."
               value={formData.notes}
               onChange={e => setFormData({...formData, notes: e.target.value})}
             />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-medium">
              Cancelar
            </button>
            <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
              <Save size={18} />
              Guardar Cliente
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
