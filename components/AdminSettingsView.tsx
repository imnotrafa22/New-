
import React, { useState, useEffect, useRef } from 'react';
import { Shield, Key, Mail, Save, Database, Trash2, AlertTriangle, Check, Image, Upload, X, LogOut } from 'lucide-react';
import { useStore } from '../hooks/useStore';

interface AdminSettingsViewProps {
  onResetSystem: () => void;
  onLogout: () => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ onResetSystem, onLogout }) => {
  const { logoUrl, updateSystemLogo } = useStore();

  // Login Settings
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Logo Settings
  const [tempLogoUrl, setTempLogoUrl] = useState('');
  const [logoSuccessMsg, setLogoSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Danger Zone
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    // Load credentials
    const stored = localStorage.getItem('neo_admin_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      setEmail(parsed.email);
      setPassword(parsed.password);
    } else {
      setEmail('admin@neostream.com');
      setPassword('admin');
    }
    
    // Load Logo
    setTempLogoUrl(logoUrl);
  }, [logoUrl]);

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    const settings = { email, password };
    localStorage.setItem('neo_admin_settings', JSON.stringify(settings));
    
    setSuccessMsg('Credenciales actualizadas correctamente.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validation: Limit size to avoid LocalStorage quota exceeded (approx 800KB limit)
      if (file.size > 800 * 1024) {
        alert('La imagen es demasiado grande (Máx 800KB). Por favor usa una imagen más pequeña o comprimida.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setTempLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveLogo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempLogoUrl) return;
    
    updateSystemLogo(tempLogoUrl);
    setLogoSuccessMsg('Logo actualizado en todo el sistema.');
    setTimeout(() => setLogoSuccessMsg(''), 3000);
  };

  const handleRestoreDefaultLogo = () => {
      const defaultLogo = "https://i.ibb.co/309088y/b1633535-3738-4e35-9856-42284c4a307c.jpg";
      setTempLogoUrl(defaultLogo);
      updateSystemLogo(defaultLogo);
      setLogoSuccessMsg('Logo restaurado al original.');
      setTimeout(() => setLogoSuccessMsg(''), 3000);
  };

  const handleFactoryReset = () => {
    onResetSystem();
    setShowResetConfirm(false);
    alert('Sistema restablecido a valores de fábrica.');
    window.location.reload(); 
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-start">
         <div>
             <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Shield className="text-indigo-600" />
                Panel de Administrador
             </h2>
             <p className="text-slate-500 mt-1">Gestiona la seguridad y los datos de tu sistema.</p>
         </div>
         <button 
           onClick={onLogout}
           className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors font-medium text-sm"
         >
            <LogOut size={18} /> Cerrar Sesión
         </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        
        {/* Personalization Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
           <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Image size={18} className="text-slate-500" />
                 Logo del Negocio
              </h3>
              <p className="text-sm text-slate-500 mt-1">Sube el logo de tu marca (PNG o JPG).</p>
           </div>
           
           <div className="p-6">
              <form onSubmit={handleSaveLogo} className="space-y-6 max-w-lg">
                 
                 <div className="flex items-start gap-6">
                    {/* Preview Area */}
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-32 h-32 border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center bg-slate-50 overflow-hidden relative group">
                            {tempLogoUrl ? (
                                <img src={tempLogoUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                            ) : (
                                <Image size={32} className="text-slate-300" />
                            )}
                        </div>
                        <span className="text-xs text-slate-400 font-medium">Vista Previa</span>
                    </div>

                    {/* Controls */}
                    <div className="flex-1 space-y-4 pt-2">
                        <div>
                            <input 
                                type="file" 
                                accept="image/png, image/jpeg" 
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            <button 
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 hover:border-indigo-300 transition-all flex items-center gap-2"
                            >
                                <Upload size={18} />
                                Subir Imagen
                            </button>
                            <p className="text-xs text-slate-400 mt-2">
                                Recomendado: PNG con fondo transparente.<br/>
                                Máximo 800KB.
                            </p>
                        </div>
                        
                        {tempLogoUrl && (
                            <button 
                                type="button"
                                onClick={handleRestoreDefaultLogo}
                                className="text-xs text-red-500 hover:text-red-700 hover:underline flex items-center gap-1"
                            >
                                <X size={12} /> Restaurar logo por defecto
                            </button>
                        )}
                    </div>
                 </div>

                 <div className="pt-2 border-t border-slate-100">
                    <button 
                      type="submit"
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 shadow-sm shadow-indigo-200 flex items-center gap-2"
                    >
                       <Save size={18} /> Guardar Logo
                    </button>
                 </div>

                 {logoSuccessMsg && (
                    <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
                       <Check size={18} /> {logoSuccessMsg}
                    </div>
                 )}
              </form>
           </div>
        </section>

        {/* Security Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
           <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Key size={18} className="text-slate-500" />
                 Credenciales de Acceso
              </h3>
              <p className="text-sm text-slate-500 mt-1">Modifica el usuario y contraseña para ingresar al CRM.</p>
           </div>
           
           <div className="p-6">
              <form onSubmit={handleSaveCredentials} className="space-y-4 max-w-lg">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico (Usuario)</label>
                    <div className="relative">
                       <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                       <input 
                         type="email"
                         required
                         value={email}
                         onChange={e => setEmail(e.target.value)}
                         className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                       />
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nueva Contraseña</label>
                    <div className="relative">
                       <Key size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                       <input 
                         type="text"
                         required
                         value={password}
                         onChange={e => setPassword(e.target.value)}
                         className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                       />
                    </div>
                 </div>

                 <div className="pt-2">
                    <button 
                      type="submit"
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 shadow-sm shadow-indigo-200 flex items-center gap-2"
                    >
                       <Save size={18} /> Guardar Credenciales
                    </button>
                 </div>

                 {successMsg && (
                    <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
                       <Check size={18} /> {successMsg}
                    </div>
                 )}
              </form>
           </div>
        </section>

        {/* Data Management Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
           <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Database size={18} className="text-slate-500" />
                 Gestión de Datos
              </h3>
              <p className="text-sm text-slate-500 mt-1">Opciones avanzadas para manejar la base de datos local.</p>
           </div>
           
           <div className="p-6 space-y-6">
              
              <div className="flex items-start justify-between p-4 bg-red-50 border border-red-100 rounded-xl">
                 <div className="flex gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-lg h-fit">
                       <AlertTriangle size={24} />
                    </div>
                    <div>
                       <h4 className="font-bold text-red-800">Restablecimiento de Fábrica</h4>
                       <p className="text-sm text-red-600 mt-1 max-w-md">
                          Esta acción eliminará <strong>todos</strong> los clientes, cuentas, ventas y servicios registrados. 
                          El sistema volverá a su estado inicial.
                       </p>
                    </div>
                 </div>
                 
                 {!showResetConfirm ? (
                    <button 
                      onClick={() => setShowResetConfirm(true)}
                      className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-600 hover:text-white transition-colors"
                    >
                       Borrar Todo
                    </button>
                 ) : (
                    <div className="flex flex-col gap-2 animate-in fade-in zoom-in duration-200">
                       <span className="text-xs font-bold text-red-700 text-center">¿Estás seguro?</span>
                       <div className="flex gap-2">
                          <button 
                            onClick={() => setShowResetConfirm(false)}
                            className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 rounded-md text-sm font-medium hover:bg-slate-50"
                          >
                             Cancelar
                          </button>
                          <button 
                            onClick={handleFactoryReset}
                            className="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm font-bold hover:bg-red-700 shadow-sm"
                          >
                             Sí, Eliminar
                          </button>
                       </div>
                    </div>
                 )}
              </div>

           </div>
        </section>

      </div>
    </div>
  );
};
