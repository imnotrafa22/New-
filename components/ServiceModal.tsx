
import React, { useState, useEffect } from 'react';
import { X, Save, Layers, Palette, DollarSign, Calculator } from 'lucide-react';
import { ServiceDef } from '../types';

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (service: ServiceDef) => void;
  initialData?: ServiceDef;
}

const COLORS = [
  { name: 'Rojo', color: 'text-red-600', bgColor: 'bg-red-100' },
  { name: 'Verde', color: 'text-green-600', bgColor: 'bg-green-100' },
  { name: 'Azul', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  { name: 'Morado', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  { name: 'Cyan', color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
  { name: 'Naranja', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  { name: 'Rosa', color: 'text-pink-600', bgColor: 'bg-pink-100' },
  { name: 'Gris', color: 'text-slate-600', bgColor: 'bg-slate-100' },
  { name: 'Indigo', color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
  { name: 'Amarillo', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
];

export const ServiceModal: React.FC<ServiceModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<ServiceDef>({
    id: '',
    name: '',
    color: 'text-slate-600',
    bgColor: 'bg-slate-100',
    logo: '',
    defaultPrice: 10,
    defaultCost: 0,
    fullAccountPrice: 0,
    maxProfiles: 1
  });

  const [activeTab, setActiveTab] = useState<'info' | 'pricing'>('info');

  useEffect(() => {
    if (initialData) {
      setFormData({
         ...initialData,
         defaultCost: initialData.defaultCost || 0,
         fullAccountPrice: initialData.fullAccountPrice || 0
      });
    } else {
      setFormData({
        id: '',
        name: '',
        color: 'text-slate-600',
        bgColor: 'bg-slate-100',
        logo: '',
        defaultPrice: 5,
        defaultCost: 10,
        fullAccountPrice: 15,
        maxProfiles: 5
      });
    }
    setActiveTab('info');
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: formData.id || formData.name.trim(),
      logo: formData.logo || formData.name.charAt(0).toUpperCase()
    });
    onClose();
  };

  const selectColor = (color: string, bgColor: string) => {
     setFormData({...formData, color, bgColor});
  }

  // Calculos simulados
  const profitPerProfile = formData.defaultPrice; // Asumimos costo 0 por perfil individual si compartimos cuenta
  const potentialTotalRevenue = formData.defaultPrice * formData.maxProfiles;
  const potentialProfit = potentialTotalRevenue - (formData.defaultCost || 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
             <Layers className="text-indigo-600" size={20} />
             <h2 className="text-lg font-semibold text-slate-800">
               {initialData ? 'Editar Servicio' : 'Nuevo Servicio'}
             </h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-4 pt-2">
            <button 
              type="button"
              onClick={() => setActiveTab('info')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'info' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
               Información Básica
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('pricing')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'pricing' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
               Precios y Costos
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {activeTab === 'info' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del Servicio</label>
                  <input
                    required
                    type="text"
                    placeholder="Ej. Paramount+"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    disabled={!!initialData}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Max Perfiles</label>
                      <input
                        required
                        type="number"
                        min="1"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.maxProfiles}
                        onChange={e => setFormData({...formData, maxProfiles: Number(e.target.value)})}
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Abreviatura (Logo)</label>
                      <input
                        type="text"
                        maxLength={2}
                        placeholder="Ej. P+"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                        value={formData.logo}
                        onChange={e => setFormData({...formData, logo: e.target.value})}
                      />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                      <Palette size={16} /> Color
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                      {COLORS.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => selectColor(c.color, c.bgColor)}
                          className={`w-full h-8 rounded-lg border flex items-center justify-center transition-all ${c.bgColor} ${c.color} ${formData.bgColor === c.bgColor ? 'ring-2 ring-offset-1 ring-slate-400' : 'border-transparent'}`}
                          title={c.name}
                        >
                            {formData.bgColor === c.bgColor && <div className="w-2 h-2 rounded-full bg-current" />}
                        </button>
                      ))}
                  </div>
                </div>
             </div>
          )}

          {activeTab === 'pricing' && (
             <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                
                {/* Cost Section */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1">
                      <DollarSign size={14} /> Costo (Al proveedor)
                   </h3>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Costo Cuenta Completa (Mensual)</label>
                      <div className="relative">
                         <span className="absolute left-3 top-2 text-slate-400">$</span>
                         <input
                           required
                           type="number"
                           className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                           value={formData.defaultCost}
                           onChange={e => setFormData({...formData, defaultCost: Number(e.target.value)})}
                         />
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Este valor se usará por defecto al crear cuentas nuevas.</p>
                   </div>
                </div>

                {/* Sale Price Section */}
                <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                   <h3 className="text-xs font-bold text-indigo-600 uppercase mb-3 flex items-center gap-1">
                      <Calculator size={14} /> Precios de Venta (Sugeridos)
                   </h3>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Perfil (1 Mes)</label>
                         <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-400">$</span>
                            <input
                              required
                              type="number"
                              className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={formData.defaultPrice}
                              onChange={e => setFormData({...formData, defaultPrice: Number(e.target.value)})}
                            />
                         </div>
                      </div>
                      <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Cuenta Completa</label>
                         <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-400">$</span>
                            <input
                              required
                              type="number"
                              className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={formData.fullAccountPrice}
                              onChange={e => setFormData({...formData, fullAccountPrice: Number(e.target.value)})}
                            />
                         </div>
                      </div>
                   </div>
                </div>
                
                {/* Mini Profit Calc */}
                <div className="flex justify-between items-center text-sm px-2">
                   <div className="text-slate-500">
                      Potencial si vendes todo por perfil:
                   </div>
                   <div className={`font-bold ${potentialProfit > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                      +${potentialProfit} /mes
                   </div>
                </div>
             </div>
          )}

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-medium">
              Cancelar
            </button>
            <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
              <Save size={18} />
              Guardar
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
