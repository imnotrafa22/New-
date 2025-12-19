
import React, { useState, useEffect } from 'react';
import { X, UserPlus, Calendar } from 'lucide-react';
import { ServiceType, Subscription, Account, Client, ServiceDef } from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sub: Omit<Subscription, 'id'>, client: Omit<Client, 'id' | 'createdAt'> | null) => void;
  accounts: Account[];
  clients: Client[];
  initialAccountId?: string;
  initialProfileName?: string;
  preSelectedServiceId?: string; // New prop for POS mode
  services: ServiceDef[];
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ 
  isOpen, onClose, onSave, accounts, clients, initialAccountId, initialProfileName, preSelectedServiceId, services
}) => {
  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [newClientData, setNewClientData] = useState({ name: '', phone: '', notes: '' });
  
  const [formData, setFormData] = useState({
    accountId: initialAccountId || '',
    profileName: initialProfileName || 'Perfil 1',
    pin: '',
    durationMonths: 1,
    price: 0,
    startDate: new Date().toISOString().split('T')[0],
  });

  // Calculate default price when account changes
  useEffect(() => {
    if (formData.accountId) {
      const account = accounts.find(a => a.id === formData.accountId);
      if (account) {
        const serviceDef = services.find(s => s.id === account.service);
        if (serviceDef) {
          setFormData(prev => ({
            ...prev,
            price: serviceDef.defaultPrice * prev.durationMonths
          }));
        }
      }
    }
  }, [formData.accountId, formData.durationMonths, accounts, services]);

  // Handle Initial Props & POS Selection
  useEffect(() => {
     if (initialAccountId) {
         setFormData(prev => ({...prev, accountId: initialAccountId}));
     } else if (preSelectedServiceId) {
         // Auto-select first available account for this service
         const firstAccount = accounts.find(a => a.service === preSelectedServiceId && a.active);
         if (firstAccount) {
             setFormData(prev => ({...prev, accountId: firstAccount.id}));
         }
     }
     
     if (initialProfileName) {
         setFormData(prev => ({...prev, profileName: initialProfileName}));
     }
  }, [initialAccountId, initialProfileName, preSelectedServiceId, accounts, isOpen]);

  // Filter accounts based on POS selection
  const availableAccounts = accounts.filter(a => {
      if (!a.active) return false;
      if (preSelectedServiceId && a.service !== preSelectedServiceId) return false;
      return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate end date
    const start = new Date(formData.startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + Number(formData.durationMonths));

    const subData: Omit<Subscription, 'id'> = {
      clientId: selectedClientId, // Will be ignored if new client
      accountId: formData.accountId,
      profileName: formData.profileName,
      pin: formData.pin,
      startDate: formData.startDate,
      endDate: end.toISOString(),
      durationMonths: Number(formData.durationMonths),
      price: Number(formData.price),
      isActive: true,
      paymentStatus: 'paid'
    };

    const clientData = mode === 'new' ? newClientData : null;
    onSave(subData, clientData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold text-slate-800">
                {preSelectedServiceId ? `Venta de ${services.find(s => s.id === preSelectedServiceId)?.name}` : 'Nueva Suscripción'}
            </h2>
            {preSelectedServiceId && <span className="text-xs text-indigo-600 font-medium">Modo Venta Rápida</span>}
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          
          {/* Client Selection */}
          <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex gap-4 border-b border-slate-200 pb-2">
              <button 
                type="button" 
                onClick={() => setMode('existing')}
                className={`text-sm font-medium pb-1 transition-colors ${mode === 'existing' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
              >
                Cliente Existente
              </button>
              <button 
                type="button" 
                onClick={() => setMode('new')}
                className={`text-sm font-medium pb-1 transition-colors ${mode === 'new' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
              >
                Nuevo Cliente
              </button>
            </div>

            {mode === 'existing' ? (
               <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Buscar Cliente</label>
                  <select 
                    required 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                  >
                    <option value="">Seleccionar...</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
                  </select>
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                 <input 
                   required
                   placeholder="Nombre Completo" 
                   className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                   value={newClientData.name}
                   onChange={e => setNewClientData({...newClientData, name: e.target.value})}
                 />
                 <input 
                   placeholder="Teléfono (WhatsApp)" 
                   type="tel"
                   className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                   value={newClientData.phone}
                   onChange={e => setNewClientData({...newClientData, phone: e.target.value})}
                 />
               </div>
            )}
          </div>

          {/* Account Selection */}
          <div className="grid grid-cols-1 gap-4">
             {!initialAccountId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cuenta</label>
                  <select 
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    value={formData.accountId}
                    onChange={(e) => setFormData({...formData, accountId: e.target.value})}
                  >
                    <option value="">
                        {availableAccounts.length > 0 ? 'Seleccionar Cuenta...' : 'No hay cuentas disponibles'}
                    </option>
                    {availableAccounts.map(a => (
                      <option key={a.id} value={a.id}>
                        {preSelectedServiceId ? a.email : `${a.service} - ${a.email}`} ({a.maxProfiles} perfiles)
                      </option>
                    ))}
                  </select>
                </div>
             )}

             <div className="grid grid-cols-2 gap-3">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Perfil</label>
                   <input
                     type="text"
                     required
                     placeholder="Ej: Perfil 1"
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                     value={formData.profileName}
                     onChange={e => setFormData({...formData, profileName: e.target.value})}
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">PIN (Opcional)</label>
                   <input
                     type="text"
                     placeholder="0000"
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                     value={formData.pin}
                     onChange={e => setFormData({...formData, pin: e.target.value})}
                   />
                </div>
             </div>
          </div>

          {/* Subscription Details */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Duración (Meses)</label>
                <div className="flex gap-2">
                   {[1, 3, 6, 12].map(m => (
                      <button 
                        key={m}
                        type="button"
                        onClick={() => setFormData({...formData, durationMonths: m})}
                        className={`flex-1 py-1 text-sm rounded border transition-colors ${formData.durationMonths === m ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 hover:bg-slate-50'}`}
                      >
                        {m}
                      </button>
                   ))}
                </div>
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Inicio</label>
                <input
                   type="date"
                   required
                   className="w-full px-3 py-[6px] border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                   value={formData.startDate}
                   onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
             </div>
          </div>

          <div className="bg-emerald-50 p-4 rounded-xl flex justify-between items-center border border-emerald-100">
             <span className="text-emerald-800 font-medium">Precio a Cobrar</span>
             <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">$</span>
                <input
                  type="number"
                  required
                  className="w-24 px-2 py-1 bg-white border border-emerald-200 rounded text-right font-bold text-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                />
             </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-medium">
              Cancelar
            </button>
            <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
              <UserPlus size={18} />
              Confirmar Venta
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
