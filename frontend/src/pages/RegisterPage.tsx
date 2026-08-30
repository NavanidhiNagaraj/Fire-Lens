import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth';
import { Flame, UserPlus, AlertCircle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('NGO');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setIsLoading(true);
    try {
      await authApi.register({
        email,
        password,
        full_name: fullName,
        role,
        organization: organization || undefined,
        phone_number: phone || undefined,
      });
      // Auto-login upon registration
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.response?.data?.detail || 'Registration failed. Please check inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-maroon-100 selection:text-maroon-900">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-maroon-800 text-white flex items-center justify-center mx-auto shadow-md">
            <Flame className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            REGISTER OPERATOR
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Join the FireLens Wildfire Intelligence & Response Platform
          </p>
        </div>

        {/* Error Notification */}
        {localError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{localError}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Full Name:
            </label>
            <input
              type="text"
              placeholder="Dr. Rajesh Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
                Email Address:
              </label>
              <input
                type="email"
                placeholder="rajesh@firelens.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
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
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
                Operator Role:
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
              >
                <option value="COMMUNITY">Community Warden / Citizen</option>
                <option value="NGO">NGO Field Volunteer / Responder</option>
                <option value="ADMIN">Chief Disaster Officer (Admin)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
                Organization:
              </label>
              <input
                type="text"
                placeholder="Nilgiris Wildlife Defense"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Phone Number (Alert Broadcasts):
            </label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-maroon-800 shadow-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-maroon-800 hover:bg-maroon-900 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50 mt-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isLoading ? 'Registering...' : 'Complete Operator Registration'}</span>
          </button>
        </form>

        {/* Login Link */}
        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <Link to="/login" className="text-maroon-800 font-semibold hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};
