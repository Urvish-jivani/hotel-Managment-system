import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building,
  BedDouble,
  Users,
  CalendarCheck,
  Receipt,
  Banknote,
  Star,
  CheckSquare,
  ShieldCheck,
  Compass,
  FileText,
  UserCheck
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();
  if (!user) return null;

  // Role based navigation links
  const linksByRole = {
    superadmin: [
      { to: '/superadmin', label: 'Global Overview', icon: LayoutDashboard, end: true },
      { to: '/superadmin/hotels', label: 'Hotel Directory', icon: Building },
      { to: '/superadmin/admins', label: 'Hotel Administrators', icon: ShieldCheck },
      { to: '/superadmin/analytics', label: 'Financial Analytics', icon: Banknote },
    ],
    admin: [
      { to: '/admin', label: 'Hotel Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/rooms', label: 'Room Inventory', icon: BedDouble },
      { to: '/admin/bookings', label: 'Guest Bookings', icon: CalendarCheck },
      { to: '/admin/customers', label: 'Customer Details', icon: UserCheck },
      { to: '/admin/staff', label: 'Staff Management', icon: Users },
      { to: '/admin/bills', label: 'Billing & Invoices', icon: Receipt },
      { to: '/admin/feedback', label: 'Customer Reviews', icon: Star },
    ],
    staff: [
      { to: '/staff', label: 'Duty Dashboard', icon: LayoutDashboard, end: true },
      { to: '/staff/salaries', label: 'My Salary Slips', icon: Banknote },
      { to: '/staff/tasks', label: 'Room Service & Tasks', icon: CheckSquare },
      { to: '/staff/feedback', label: 'Guest Feedback', icon: Star },
    ],
    customer: [
      { to: '/customer', label: 'My Guest Hub', icon: LayoutDashboard, end: true },
      { to: '/customer/explore', label: 'Explore & Book Rooms', icon: Compass },
      { to: '/customer/bookings', label: 'My Bookings & Bills', icon: Receipt },
      { to: '/customer/feedback', label: 'Rate & Review Stay', icon: Star },
    ]
  };

  const navLinks = linksByRole[user.role] || linksByRole.customer;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Top Welcome Card */}
      <div className="p-4 border-b border-slate-100">
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            {user.role === 'superadmin' ? 'Master Control' : (user.role === 'admin' ? 'Hotel Manager' : (user.role === 'staff' ? 'Staff Portal' : 'Guest Member'))}
          </div>
          <div className="text-sm font-bold text-slate-800 truncate mt-0.5">{user.name}</div>
          <div className="text-xs text-slate-500 truncate">{user.email}</div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="p-3 space-y-1 flex-1">
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm shadow-slate-900/10'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-100 text-[11px] text-slate-400">
        <div>GrandStay Management System</div>
        <div className="text-slate-500 font-medium">v1.0.0 • Connected</div>
      </div>
    </aside>
  );
}
