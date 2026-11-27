import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Lock, 
  Mail, 
  ArrowRight, 
  ShieldAlert, 
  Hotel, 
  Briefcase, 
  UserCheck, 
  Sparkles,
  AlertCircle 
} from 'lucide-react';

export default function Login() {
  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectByRole = (role) => {
    if (role === 'superadmin') navigate('/superadmin');
    else if (role === 'admin') navigate('/admin');
    else if (role === 'staff') navigate('/staff');
    else navigate('/customer');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      redirectByRole(res.user.role);
    } else {
      setError(res.message || 'Invalid credentials');
    }
  };

  const handleDemo = async (role) => {
    setError('');
    setLoading(true);
    const res = await quickDemoLogin(role);
    setLoading(false);
    if (res.success) {
      redirectByRole(res.user.role);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center space-x-2.5 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-700 via-brand-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
            <Building2 className="w-6 h-6" />
          </div>
        </Link>
        <h2 className="mt-4 text-3xl font-serif font-bold text-slate-900 tracking-tight">
          Welcome to Grand<span className="text-brand-600">Stay</span>
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to access your designated panel (Super Admin, Admin, Staff, or Customer)
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-2xl sm:px-10 border border-slate-200/80">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Email Address or Full Name / Username
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. prashant@hotel.com or Prashant Yadav"
                  className="block w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <span className="text-xs text-brand-600 font-medium">Default: admin123</span>
              </div>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to My Panel'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick 1-Click Demo Login Panel Selector */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>1-Click Test Demo Logins:</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemo('superadmin')}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 font-medium text-left transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-purple-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-[11px]">1. Super Admin</div>
                  <div className="text-[10px] text-purple-600">All Hotels Data</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemo('admin')}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 font-medium text-left transition-colors"
              >
                <Hotel className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-[11px]">2. Hotel Admin</div>
                  <div className="text-[10px] text-blue-600">Staff & Rooms</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemo('staff')}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-medium text-left transition-colors"
              >
                <Briefcase className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-[11px]">3. Staff Panel</div>
                  <div className="text-[10px] text-emerald-600">Salary & Tasks</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemo('customer')}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 font-medium text-left transition-colors"
              >
                <UserCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-[11px]">4. Customer</div>
                  <div className="text-[10px] text-amber-600">Book & Bills</div>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create Customer or Staff Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
