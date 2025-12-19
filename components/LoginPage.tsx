
import React, { useState, useEffect } from 'react';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
  logoUrl: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, logoUrl }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Default credentials
  const DEFAULT_EMAIL = 'admin@neostream.com';
  const DEFAULT_PASS = 'admin';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      // Get stored credentials or use defaults
      const storedSettings = localStorage.getItem('neo_admin_settings');
      const settings = storedSettings ? JSON.parse(storedSettings) : null;

      const validEmail = settings?.email || DEFAULT_EMAIL;
      const validPass = settings?.password || DEFAULT_PASS;

      if (email.toLowerCase() === validEmail.toLowerCase() && password === validPass) {
        onLogin();
      } else {
        setError('Credenciales incorrectas. Intenta de nuevo.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-slate-900 z-0"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[128px] opacity-20 z-0"></div>
      <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-500 rounded-full blur-[128px] opacity-20 z-0"></div>

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative z-10 mx-4 border border-slate-100">
        
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-900/20">
             <img 
               src={logoUrl}
               alt="Neostream" 
               className="h-16 w-auto object-contain rounded-lg"
             />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Bienvenido de nuevo</h1>
          <p className="text-slate-500 text-sm mt-1">Ingresa a tu panel de Neostream CRM</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2 border border-red-100 animate-in fade-in slide-in-from-top-1">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Correo Electrónico</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input
                type="email"
                required
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                placeholder={DEFAULT_EMAIL}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Contraseña</label>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
             <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
                <span className="text-slate-500">Recordarme</span>
             </label>
             <a href="#" className="text-blue-600 font-medium hover:underline">¿Olvidaste tu clave?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Iniciar Sesión <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
        
        <p className="text-center text-xs text-slate-400 mt-8">
           &copy; {new Date().getFullYear()} Neostream CRM. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
};
