import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth';
import { Flame, LogIn, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, quickLoginDemo, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.response?.data?.detail || 'Authentication failed. Please check credentials.');
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setLocalError(null);
    try {
      await quickLoginDemo(role);
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.response?.data?.detail || 'Failed to authenticate demo account.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-maroon-100 selection:text-maroon-900">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-maroon-800 text-white flex items-center justify-center mx-auto shadow-md">
            <Flame className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            FIRELENS
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            AI-Powered Wildfire Intelligence & Response Center
          </p>
        </div>

        {/* Error Notification */}
        {localError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{localError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Operator Email Address:
            </label>
            <input
              type="email"
              placeholder="operator@firelens.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-maroon-800 shadow-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Password:
            </label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-maroon-800 shadow-xs"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-maroon-800 hover:bg-maroon-900 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{isLoading ? 'Authenticating...' : 'Sign In as Operator'}</span>
          </button>
        </form>

        {/* 1-Click Demo Profiles */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="text-[11px] text-slate-500 font-medium text-center">
            Quick 1-Click Demo Access:
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDemoLogin('ADMIN')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-maroon-50 hover:border-maroon-300 text-left transition-colors group"
            >
              <div className="font-bold text-xs text-slate-900 group-hover:text-maroon-900">Admin</div>
              <div className="text-[10px] text-slate-500">Chief Officer</div>
            </button>

            <button
              onClick={() => handleDemoLogin('NGO')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-maroon-50 hover:border-maroon-300 text-left transition-colors group"
            >
              <div className="font-bold text-xs text-slate-900 group-hover:text-maroon-900">NGO</div>
              <div className="text-[10px] text-slate-500">Responder</div>
            </button>

            <button
              onClick={() => handleDemoLogin('COMMUNITY')}
              className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-maroon-50 hover:border-maroon-300 text-left transition-colors group"
            >
              <div className="font-bold text-xs text-slate-900 group-hover:text-maroon-900">Community</div>
              <div className="text-[10px] text-slate-500">Warden</div>
            </button>
          </div>
        </div>

        {/* Register Link */}
        <div className="text-center text-xs text-slate-500">
          Need a new operator account?{' '}
          <Link to="/register" className="text-maroon-800 font-semibold hover:underline">
            Register operator
          </Link>
        </div>
      </div>
    </div>
  );
};
