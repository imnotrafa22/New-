
import React, { useState, useEffect } from 'react';
import { X, Save, Shield, Calendar, DollarSign, Mail, Key, Hash, FileText, Power } from 'lucide-react';
import { Account, ServiceType, ServiceDef } from '../types';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (account: Omit<Account, 'id'> | Account) => void;
  services: ServiceDef[];
  initialData?: Account;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, onSave, services, initialData }) => {
  const [formData, setFormData] = useState({
    service: 'Netflix' as ServiceType,
    email: '',
    password: '',
    cost: 0,
    providerRenewalDate: new Date().toISOString().split('T')[0],
    maxProfiles: 5,
    notes: '',
    active: true
  });

  // Load initial data if editing, or reset if new
  useEffect(() => {
    if (initialData) {
      setFormData({
        service: initialData.service,
        email: initialData.email,
        password: initialData.password || '',
        cost: initialData.cost,
        providerRenewalDate: initialData.providerRenewalDate.split('T')[0],
        maxProfiles: initialData.maxProfiles,
        notes: initialData.notes || '',
        active: initialData.active
      });
    } else {
      // Default reset for new account
      const defaultService = services[0];
      setFormData({
        service: defaultService?.id || 'Netflix',
        email: '',
        password: '',
        cost: defaultService?.defaultCost || 0, // Auto-fill cost
        providerRenewalDate: new Date().toISOString().split('T')[0],
        maxProfiles: defaultService?.maxProfiles || 5,
        notes: '',
        active: true
      });
    }
  }, [initialData, isOpen, services]);

  // Update defaults when service changes (only if adding new)
  const handleServiceChange = (serviceId: string) => {
    const def = services.find(s => s.id === serviceId);
    setFormData(prev => ({
      ...prev,
      service: serviceId,
      maxProfiles: !initialData && def ? def.maxProfiles : prev.maxProfiles, // Don't overwrite maxProfiles if editing
      cost: !initialData && def ? (def.defaultCost || 0) : prev.cost // Auto-fill cost from service definition
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      cost: Number(formData.cost),
      maxProfiles: Number(formData.maxProfiles)
    };

    if (initialData) {
       onSave({ ...initialData, ...payload });
    } else {
       onSave(payload);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
             <Shield className="text-indigo-600" size={20} />
             <h2 className="text-lg font-semibold text-slate-800">
                {initialData ? 'Editar Cuenta' : 'Agregar Nueva Cuenta'}
             </h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          
          {/* Status Toggle (Only visible if editing or explicit need) */}
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
             <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-full ${formData.active ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                   <Power size={16} />
                </div>
                <span className="text-sm font-medium text-slate-700">Estado de la cuenta</span>
             </div>
             <button
               type="button"
               onClick={() => setFormData(prev => ({ ...prev, active: !prev.active }))}
               className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.active ? 'bg-emerald-500' : 'bg-slate-300'}`}
             >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.active ? 'translate-x-6' : 'translate-x-1'}`} />
             </button>
          </div>

          {/* Service Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Servicio</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
               {services.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleServiceChange(s.id)}
                    className={`px-2 py-2 text-xs font-medium rounded-lg border transition-all truncate ${
                        formData.service === s.id 
                        ? `${s.bgColor} ${s.color} border-current ring-1 ring-current` 
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {s.name}
                  </button>
               ))}
            </div>
          </div>

          {/* Credentials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Email / Usuario</label>
               <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="email"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="correo@ejemplo.com"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
               </div>
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
               <div className="relative">
                  <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="text"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="password123"
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                  />
               </div>
            </div>
          </div>

          {/* Provider Details */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
             <h3 className="text-xs font-semibold text-slate-500 uppercase">Datos del Proveedor</h3>
             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-medium text-slate-700 mb-1">Costo Mensual (Tu Pago)</label>
                   <div className="relative">
                      <DollarSign size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        type="number"
                        className="w-full pl-7 pr-3 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        value={formData.cost}
                        onChange={e => setFormData({...formData, cost: Number(e.target.value)})}
                      />
                   </div>
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-700 mb-1">Próximo Pago</label>
                   <div className="relative">
                      <input
                        required
                        type="date"
                        className="w-full px-2 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        value={formData.providerRenewalDate}
                        onChange={e => setFormData({...formData, providerRenewalDate: e.target.value})}
                      />
                   </div>
                </div>
             </div>
          </div>

          {/* Configuration */}
          <div className="grid grid-cols-3 gap-4">
             <div className="col-span-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Max Perfiles</label>
                <div className="relative">
                   <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                   <input
                     required
                     type="number"
                     className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                     value={formData.maxProfiles}
                     onChange={e => setFormData({...formData, maxProfiles: Number(e.target.value)})}
                   />
                </div>
             </div>
             <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Notas (Opcional)</label>
                <div className="relative">
                   <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                   <input
                     type="text"
                     placeholder="Ej: Proveedor Juan..."
                     className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                     value={formData.notes}
                     onChange={e => setFormData({...formData, notes: e.target.value})}
                   />
                </div>
             </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-medium">
              Cancelar
            </button>
            <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
              <Save size={18} />
              {initialData ? 'Actualizar Cuenta' : 'Guardar Cuenta'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
