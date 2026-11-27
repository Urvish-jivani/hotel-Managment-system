import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/StatsCard';
import { 
  Hotel, 
  BedDouble, 
  Users, 
  Receipt, 
  CalendarCheck, 
  TrendingUp, 
  Star, 
  Plus, 
  Sparkles,
  ChevronRight,
  AlertCircle,
  UserCheck
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const hotelId = user?.hotelId;
        if (!hotelId) {
          // If user object doesn't have hotelId cached yet, refresh me
          const meRes = await api.get('/auth/me');
          if (meRes.data.success && meRes.data.user?.hotelId) {
            const res = await api.get(`/stats/admin?hotelId=${meRes.data.user.hotelId}`);
            if (res.data.success) setStats(res.data.data);
          }
          return;
        }

        const res = await api.get(`/stats/admin?hotelId=${hotelId}`);
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load Admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, [user]);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-3">Loading Hotel Admin console...</p>
      </div>
    );
  }

  const isBrandNewHotel = (stats?.totalRooms ?? 0) === 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200 mb-2">
            <Hotel className="w-3.5 h-3.5" />
            Hotel Management Portal
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            {stats?.hotelName || 'Hotel Admin'} Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {stats?.hotelCity ? `${stats.hotelCity} • ` : ''}Operational center for room inventory, staff monthly payroll, customer bookings, and invoicing.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/admin/rooms"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Room</span>
          </Link>
          <Link
            to="/admin/customers"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>Customer Details</span>
          </Link>
          <Link
            to="/admin/staff"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Manage Staff</span>
          </Link>
        </div>
      </div>

      {/* Brand New Hotel Onboarding Banner */}
      {isBrandNewHotel && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-amber-50 border border-blue-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-serif">
                Welcome to your new hotel: {stats?.hotelName || 'Your Hotel'}!
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-xl">
                Your new hotel is active. You currently have 0 rooms and 0 staff. Get started by adding your first Deluxe or Suite room and registering your team.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start md:self-center">
            <Link
              to="/admin/rooms"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Room</span>
            </Link>
            <Link
              to="/admin/staff"
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold rounded-xl transition-colors"
            >
              <span>Add Staff</span>
            </Link>
          </div>
        </div>
      )}

      {/* KPI Cards (Displays 100% genuine real-time data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Available Rooms"
          value={`${stats?.availableRooms ?? 0} / ${stats?.totalRooms ?? 0}`}
          subtitle={`${stats?.occupancyRate ?? 0}% occupancy rate`}
          icon={BedDouble}
          color="blue"
        />
        <StatsCard
          title="Valued Customers"
          value={stats?.customersCount ?? 0}
          subtitle="Registered hotel guests"
          icon={UserCheck}
          color="purple"
        />
        <StatsCard
          title="Registered Staff"
          value={stats?.staffCount ?? 0}
          subtitle={stats?.feedbacksCount > 0 ? `Avg: ${stats?.avgRating} ★` : 'Active personnel'}
          icon={Users}
          color="indigo"
        />
        <StatsCard
          title="Active Guest Bookings"
          value={stats?.activeBookings ?? 0}
          subtitle={`${stats?.bookingsCount ?? 0} lifetime bookings`}
          icon={CalendarCheck}
          color="amber"
        />
        <StatsCard
          title="Monthly Hotel Revenue"
          value={`₹${(stats?.monthlyRevenue ?? 0).toLocaleString()}`}
          subtitle="Recorded income"
          icon={TrendingUp}
          color="green"
        />
      </div>

      {/* Quick Ops Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3">
              <BedDouble className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-serif font-bold text-slate-900">Room Inventory</h3>
            <p className="text-xs text-slate-500 mt-1">
              Add new rooms and suites. Inspect live availability and pricing.
            </p>
          </div>
          <Link
            to="/admin/rooms"
            className="mt-4 inline-flex items-center text-xs font-bold text-blue-600 hover:text-blue-700 gap-1"
          >
            Rooms ({stats?.totalRooms ?? 0}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-serif font-bold text-slate-900">Customer Details</h3>
            <p className="text-xs text-slate-500 mt-1">
              Inspect guest directory, verify contact information, and delete customer accounts.
            </p>
          </div>
          <Link
            to="/admin/customers"
            className="mt-4 inline-flex items-center text-xs font-bold text-purple-600 hover:text-purple-700 gap-1"
          >
            Customers ({stats?.customersCount ?? 0}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-serif font-bold text-slate-900">Staff & Salaries</h3>
            <p className="text-xs text-slate-500 mt-1">
              Disburse 15-day salary payouts, assign duty, and review attendance.
            </p>
          </div>
          <Link
            to="/admin/staff"
            className="mt-4 inline-flex items-center text-xs font-bold text-emerald-600 hover:text-emerald-700 gap-1"
          >
            Manage Staff ({stats?.staffCount ?? 0}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-serif font-bold text-slate-900">Bookings & Invoices</h3>
            <p className="text-xs text-slate-500 mt-1">
              Check guests in/out, view billing records, and print official tax invoices.
            </p>
          </div>
          <Link
            to="/admin/bookings"
            className="mt-4 inline-flex items-center text-xs font-bold text-amber-600 hover:text-amber-700 gap-1"
          >
            Bookings ({stats?.bookingsCount ?? 0}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
