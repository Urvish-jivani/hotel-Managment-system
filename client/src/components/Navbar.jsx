import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Building2, 
  LogOut, 
  User, 
  ChevronDown, 
  ShieldAlert, 
  Hotel, 
  Briefcase, 
  UserCheck, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

const roleBadges = {
  superadmin: {
    label: 'Super Admin',
    bg: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: ShieldAlert
  },
  admin: {
    label: 'Hotel Admin',
    bg: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Hotel
  },
  staff: {
    label: 'Staff Member',
    bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    icon: Briefcase
  },
  customer: {
    label: 'Guest / Customer',
    bg: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: UserCheck
  }
};

export default function Navbar() {
  const { user, logout, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState(null);

  useEffect(() => {
    const fetchDemo = async () => {
      try {
        const res = await api.get('/auth/demo-accounts');
        if (res.data.success) {
          setDemoAccounts(res.data.data);
        }
      } catch (err) {}
    };
    fetchDemo();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSwitchDemo = async (role) => {
    const targetEmail = demoAccounts?.[role]?.email || role;
    await quickDemoLogin(targetEmail);
    setDemoOpen(false);
    if (role === 'superadmin') navigate('/superadmin');
    else if (role === 'admin') navigate('/admin');
    else if (role === 'staff') navigate('/staff');
    else navigate('/customer');
  };

  const badge = user ? (roleBadges[user.role] || roleBadges.customer) : null;
  const RoleIcon = badge ? badge.icon : User;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-500 to-amber-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-xl text-slate-900 tracking-tight flex items-center gap-1.5">
                  Grand<span className="text-brand-600">Stay</span>
                  <span className="text-[10px] uppercase font-sans font-extrabold tracking-widest px-1.5 py-0.5 rounded bg-slate-900 text-amber-400">
                    Pro
                  </span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium">Hotel Management Suite</span>
              </div>
            </Link>

            {/* Current Panel Badge */}
            {user && (
              <div className="hidden md:flex items-center space-x-2 ml-4 pl-4 border-l border-slate-200">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}>
                  <RoleIcon className="w-3.5 h-3.5" />
                  {badge.label} Panel
                </span>
              </div>
            )}
          </div>

          {/* Right Navigation & Controls */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Quick Demo Switcher Pill (Super handy for clients and testers) */}
            <div className="relative">
              <button
                onClick={() => setDemoOpen(!demoOpen)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-300/80 shadow-xs"
                title="Switch demo panels instantly"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                <span>Switch Panel Demo</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {demoOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-xl ring-1 ring-black/5 divide-y divide-slate-100 py-1.5 z-50">
                  <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Registered 1-Click Role Switch
                  </div>
                  <button
                    onClick={() => handleSwitchDemo('superadmin')}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
                      <span className="truncate">1. {demoAccounts?.superadmin?.name || 'Super Admin'}</span>
                    </span>
                    <span className="text-[10px] text-purple-600 font-semibold shrink-0">Global</span>
                  </button>
                  <button
                    onClick={() => handleSwitchDemo('admin')}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                      <span className="truncate">2. {demoAccounts?.admin?.name || 'Hotel Admin'}</span>
                    </span>
                    <span className="text-[10px] text-blue-600 font-semibold shrink-0">Royal dine</span>
                  </button>
                  <button
                    onClick={() => handleSwitchDemo('staff')}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0"></span>
                      <span className="truncate">3. {demoAccounts?.staff?.name || 'Staff Panel'}</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold shrink-0">Staff</span>
                  </button>
                  <button
                    onClick={() => handleSwitchDemo('customer')}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-amber-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0"></span>
                      <span className="truncate">4. {demoAccounts?.customer?.name || 'Customer'}</span>
                    </span>
                    <span className="text-[10px] text-amber-600 font-semibold shrink-0">Guest</span>
                  </button>
                </div>
              )}
            </div>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center space-x-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=cb8637&color=fff`}
                    alt={user.name}
                    className="w-8 h-8 rounded-lg object-cover ring-2 ring-slate-200"
                  />
                  <div className="hidden lg:block text-left text-xs">
                    <div className="font-semibold text-slate-800 truncate max-w-[120px]">{user.name}</div>
                    <div className="text-[11px] text-slate-400 capitalize">{user.role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200/80 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                        {user.role}
                      </div>
                    </div>

                    <div className="py-1">
                      {user.role === 'customer' && (
                        <Link
                          to="/customer/bookings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          My Bookings & Invoices
                        </Link>
                      )}
                      {user.role === 'staff' && (
                        <Link
                          to="/staff/salaries"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          My Salary Slips
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link
                          to="/admin/rooms"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          Manage Room Inventory
                        </Link>
                      )}
                      {user.role === 'superadmin' && (
                        <Link
                          to="/superadmin/hotels"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          Manage All Hotels
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-all hover:shadow"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
