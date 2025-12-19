import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ServiceType, Sale } from '../types';
import { getAllServices } from './ServiceBadge';

interface NewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sale: Omit<Sale, 'id'>) => void;
}

export const NewSaleModal: React.FC<NewSaleModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    service: 'Netflix' as ServiceType,
    durationMonths: 1,
    price: 0,
    startDate: new Date().toISOString().split('T')[0],
  });

  const services = getAllServices();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto-update price when service changes
    if (name === 'service') {
       const selectedService = services.find(s => s.id === value);
       setFormData(prev => ({
         ...prev,
         service: value as ServiceType,
         price: selectedService ? selectedService.defaultPrice * prev.durationMonths : 0
       }));
    } else if (name === 'durationMonths') {
       const months = parseInt(value) || 1;
       const selectedService = services.find(s => s.id === formData.service);
       setFormData(prev => ({
         ...prev,
         durationMonths: months,
         price: selectedService ? selectedService.defaultPrice * months : 0
       }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      price: Number(formData.price),
      durationMonths: Number(formData.durationMonths),
      active: true,
    });
    onClose();
    // Reset form lightly (optional)
    setFormData(prev => ({ ...prev, customerName: '', customerPhone: '' }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800">Nueva Venta</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Servicio</label>
            <div className="grid grid-cols-2 gap-2">
              {services.map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleChange({ target: { name: 'service', value: s.id } } as any)}
                  className={`px-3 py-2 text-sm rounded-lg border text-left transition-all ${
                    formData.service === s.id 
                      ? `${s.bgColor} ${s.color} border-current ring-1 ring-current` 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Inicio</label>
              <input
                required
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duración (Meses)</label>
              <input
                required
                type="number"
                min="1"
                max="12"
                name="durationMonths"
                value={formData.durationMonths}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Precio Total</label>
             <div className="relative">
                <span className="absolute left-3 top-2 text-slate-500">$</span>
                <input
                  required
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-semibold text-slate-800"
                />
             </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Datos del Cliente</label>
            <div className="space-y-3">
              <input
                required
                type="text"
                name="customerName"
                placeholder="Nombre Completo"
                value={formData.customerName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
               <input
                type="tel"
                name="customerPhone"
                placeholder="Teléfono / WhatsApp"
                value={formData.customerPhone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium">
              Cancelar
            </button>
            <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm shadow-indigo-200">
              Registrar Venta
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
