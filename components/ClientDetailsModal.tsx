
import React, { useState } from 'react';
import { X, Phone, Mail, Edit, MessageCircle, Clock, CheckCircle, Key, Copy, LogOut } from 'lucide-react';
import { Client, Subscription, Account, ServiceDef } from '../types';
import { ServiceBadge } from './ServiceBadge';
import { ConfirmationDialog } from './ConfirmationDialog';

interface ClientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client;
  subscriptions: Subscription[];
  accounts: Account[];
  services: ServiceDef[];
  onEditClient: (client: Client) => void;
  onRemind: (sub: Subscription, days: number) => void;
  onCancel: (subId: string) => void;
}

export const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({ 
  isOpen, onClose, client, subscriptions, accounts, services, onEditClient, onRemind, onCancel
}) => {
  const [showPassword, setShowPassword] = useState<string | null>(null);
  
  // Confirmation State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    subId: string;
    profileName: string;
  }>({ isOpen: false, subId: '', profileName: '' });

  if (!isOpen) return null;

  const activeSubs = subscriptions.filter(s => s.isActive);
  const inactiveSubs = subscriptions.filter(s => !s.isActive);

  // Parse local YYYY-MM-DD
  const parseLocalDate = (dateStr: string) => {
    if(!dateStr) return new Date();
    const [y, m, d] = dateStr.split('T')[0].split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const getDaysLeft = (dateStr: string) => {
    const target = parseLocalDate(dateStr);
    const now = new Date();
    now.setHours(0,0,0,0);
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const copyToClipboard = (text: string) => {
     navigator.clipboard.writeText(text);
  };

  const initiateCancel = (subId: string, profileName: string) => {
    setConfirmDialog({ isOpen: true, subId, profileName });
  };

  const handleConfirmCancel = () => {
    onCancel(confirmDialog.subId);
    setConfirmDialog({ ...confirmDialog, isOpen: false });
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black bg-opacity-50 sm:p-4 backdrop-blur-sm">
        <div className="bg-white sm:rounded-2xl rounded-t-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
          
          {/* Header */}
          <div className="flex justify-between items-start p-6 border-b border-slate-100 bg-slate-50">
            <div className="flex gap-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600 border-4 border-white shadow-sm">
                  {client.name.charAt(0).toUpperCase()}
              </div>
              <div>
                  <h2 className="text-xl font-bold text-slate-800">{client.name}</h2>
                  <div className="flex flex-col gap-1 mt-1 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <Phone size={14} /> 
                        <a href={`https://wa.me/${client.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="hover:text-indigo-600 hover:underline">{client.phone}</a>
                    </div>
                    {client.email && (
                        <div className="flex items-center gap-2">
                          <Mail size={14} /> {client.email}
                        </div>
                    )}
                  </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onEditClient(client)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Editar datos">
                  <Edit size={20} />
              </button>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Active Subscriptions */}
            <section>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-500" />
                  Suscripciones Activas
              </h3>
              <div className="space-y-3">
                  {activeSubs.length === 0 && <p className="text-slate-400 text-sm italic">Este cliente no tiene servicios activos.</p>}
                  {activeSubs.map(sub => {
                    const account = accounts.find(a => a.id === sub.accountId);
                    const srvDef = services.find(s => s.id === account?.service);
                    const daysLeft = getDaysLeft(sub.endDate);
                    const isLate = daysLeft < 0;

                    return (
                        <div key={sub.id} className={`border rounded-xl p-4 transition-all ${isLate ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200 hover:border-indigo-200 hover:shadow-sm'}`}>
                          <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <ServiceBadge service={account?.service || 'Netflix'} customDef={srvDef} />
                                <span className="text-sm font-medium text-slate-700">{sub.profileName}</span>
                              </div>
                              <span className={`px-2 py-1 rounded text-xs font-bold ${isLate ? 'bg-red-200 text-red-700' : daysLeft <= 5 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {isLate ? `Vencido (${Math.abs(daysLeft)}d)` : `${daysLeft} días restantes`}
                              </span>
                          </div>
                          
                          {/* Account Credentials Quick View */}
                          <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 mb-3 border border-slate-100">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-xs text-slate-400">Cuenta</span>
                                <button onClick={() => copyToClipboard(account?.email || '')} className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
                                    <Copy size={10} /> Copiar
                                </button>
                              </div>
                              <div className="font-mono text-slate-800 truncate mb-2">{account?.email}</div>
                              
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Contraseña</span>
                                <button 
                                  onClick={() => setShowPassword(showPassword === account?.id ? null : account?.id || null)}
                                  className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-800"
                                >
                                    <Key size={12} /> {showPassword === account?.id ? 'Ocultar' : 'Ver'}
                                </button>
                              </div>
                              {showPassword === account?.id && (
                                <div className="font-mono text-slate-800 mt-1">{account?.password}</div>
                              )}
                              {sub.pin && (
                                <div className="mt-2 text-xs border-t border-slate-200 pt-1 flex gap-2">
                                    <span className="text-slate-400">PIN:</span>
                                    <span className="font-mono font-bold text-slate-700">{sub.pin}</span>
                                </div>
                              )}
                          </div>

                          <div className="flex gap-2">
                              <button 
                                onClick={() => onRemind(sub, daysLeft)}
                                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
                              >
                                <MessageCircle size={16} /> Recordar
                              </button>
                              <button 
                                onClick={() => initiateCancel(sub.id, sub.profileName)}
                                className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 py-2 rounded-lg text-sm font-medium hover:bg-red-100 border border-red-100"
                              >
                                <LogOut size={16} /> Liberar Perfil
                              </button>
                          </div>
                        </div>
                    );
                  })}
              </div>
            </section>

            {/* Inactive/History */}
            {inactiveSubs.length > 0 && (
              <section className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                    <Clock size={16} />
                    Historial / Inactivos
                  </h3>
                  <div className="space-y-2 opacity-75">
                    {inactiveSubs.map(sub => {
                        const account = accounts.find(a => a.id === sub.accountId);
                        const srvDef = services.find(s => s.id === account?.service);
                        return (
                          <div key={sub.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                              <div className="flex items-center gap-2">
                                <ServiceBadge service={account?.service || 'Netflix'} customDef={srvDef} size="sm" className="opacity-70" />
                                <span className="text-xs text-slate-500">{sub.profileName}</span>
                              </div>
                              <span className="text-xs text-slate-400">Venció: {parseLocalDate(sub.endDate).toLocaleDateString()}</span>
                          </div>
                        );
                    })}
                  </div>
              </section>
            )}

            {client.notes && (
              <section className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                  <h4 className="text-xs font-bold text-yellow-800 uppercase mb-1">Notas</h4>
                  <p className="text-sm text-yellow-800">{client.notes}</p>
              </section>
            )}

          </div>
        </div>
      </div>

      <ConfirmationDialog 
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={handleConfirmCancel}
        title="Liberar Perfil"
        message={`¿Estás seguro de liberar el perfil "${confirmDialog.profileName}"? Pasará al historial como inactivo.`}
        confirmText="Sí, liberar"
        isDestructive={true}
      />
    </>
  );
};
