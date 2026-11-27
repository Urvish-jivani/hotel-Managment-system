import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatsCard from '../../components/StatsCard';
import Modal from '../../components/Modal';
import { 
  Building, 
  TrendingUp, 
  BedDouble, 
  Users, 
  UserCheck,
  DollarSign, 
  ShieldAlert, 
  ShieldCheck,
  Plus, 
  Star, 
  MapPin, 
  ChevronRight,
  Mail,
  Phone,
  Trash2,
  Check,
  AlertCircle
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchData = async () => {
    try {
      const [statsRes, hotelsRes, adminsRes] = await Promise.all([
        api.get('/stats/superadmin'),
        api.get('/hotels'),
        api.get('/staff/admins')
      ]);
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (hotelsRes.data.success) setHotels(hotelsRes.data.data);
      if (adminsRes.data.success) setAdmins(adminsRes.data.data);
    } catch (err) {
      console.error('Failed to load Super Admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteAdminClick = (admin) => {
    setAdminToDelete(admin);
    setDeleteModalOpen(true);
  };

  const confirmDeleteAdmin = async () => {
    if (!adminToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/staff/admins/${adminToDelete._id}`);
      if (res.data.success) {
        setAdmins(prev => prev.filter(a => a._id !== adminToDelete._id));
        setMessage({ text: res.data.message || `Administrator "${adminToDelete.name}" deleted successfully!`, type: 'success' });
        setDeleteModalOpen(false);
        setAdminToDelete(null);
        fetchData();
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to delete administrator', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-3">Loading Super Admin analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200 mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Global Control Center
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Super Admin Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time multi-hotel financial performance, room occupancy, and administrator status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/superadmin/admins"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Manage Admins</span>
          </Link>
          <Link
            to="/superadmin/hotels"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Hotel</span>
          </Link>
        </div>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-xs font-medium flex items-center gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Global Dynamic KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatsCard
          title="Total Properties"
          value={stats?.totalHotels ?? hotels.length ?? 0}
          subtitle="Operating hotels"
          icon={Building}
          color="purple"
        />
        <StatsCard
          title="Valued Customers"
          value={stats?.totalCustomers ?? 0}
          subtitle="Registered guests"
          icon={UserCheck}
          color="blue"
        />
        <StatsCard
          title="Active Staff"
          value={stats?.totalStaff ?? 0}
          subtitle="Personnel on payroll"
          icon={Users}
          color="indigo"
        />
        <StatsCard
          title="Monthly Income"
          value={`₹${(stats?.totalMonthlyIncome ?? 0).toLocaleString()}`}
          subtitle="Aggregated income"
          icon={TrendingUp}
          color="green"
        />
        <StatsCard
          title="Gross Revenue"
          value={`₹${(stats?.totalGrossRevenue ?? 0).toLocaleString()}`}
          subtitle="Lifetime revenue"
          icon={DollarSign}
          color="amber"
        />
        <StatsCard
          title="Global Occupancy"
          value={`${stats?.occupancyRate ?? 0}%`}
          subtitle={`${stats?.bookedRooms ?? 0}/${stats?.totalRooms ?? 0} occupied`}
          icon={BedDouble}
          color="purple"
        />
      </div>

      {/* Multi-Hotel Monthly Income Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 font-serif">
              Multi-Hotel Revenue & Performance Breakdown
            </h2>
            <p className="text-xs text-slate-500">Live dynamic hotel properties stored in persistent database</p>
          </div>
          <Link
            to="/superadmin/hotels"
            className="text-xs font-semibold text-purple-700 hover:text-purple-800 flex items-center gap-1"
          >
            Manage Directory <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-6">Hotel Property</th>
                <th className="py-3 px-6">Location</th>
                <th className="py-3 px-6 text-center">Stars</th>
                <th className="py-3 px-6 text-right">Monthly Income</th>
                <th className="py-3 px-6 text-right">Total Revenue</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {hotels.map((hotel) => (
                <tr key={hotel._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <img
                        src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=200&q=80'}
                        alt={hotel.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{hotel.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{hotel.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {hotel.city}, {hotel.country}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {hotel.starRating}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right font-bold text-emerald-600 text-sm">
                    ₹{(hotel.monthlyRevenue ?? 0).toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-right font-semibold text-slate-900">
                    ₹{(hotel.totalRevenue ?? 0).toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                      {hotel.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link
                      to="/superadmin/hotels"
                      className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Edit / Update
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hotel Administrators Registry Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 font-serif flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Registered Hotel Administrators</span>
            </h2>
            <p className="text-xs text-slate-500">Live directory of all hotel managers and administrators</p>
          </div>
          <Link
            to="/superadmin/admins"
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1"
          >
            View Full Registry ({admins.length}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-6">Administrator</th>
                <th className="py-3 px-6">Assigned Property</th>
                <th className="py-3 px-6">Contact Email</th>
                <th className="py-3 px-6">Phone</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {admins.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400 text-xs">
                    No hotel administrators registered yet.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                          {admin.name?.[0] || 'A'}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{admin.name}</div>
                          <div className="text-[10px] text-blue-600 font-semibold uppercase">Hotel Admin</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="font-medium text-slate-800 flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-brand-600" />
                        {admin.hotelName || admin.hotelId?.name || 'Assigned Hotel'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-600">
                      {admin.email}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {admin.phone || '+91 98000 00000'}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Active
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to="/superadmin/admins"
                          className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteAdminClick(admin)}
                          className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Hotel Administrator"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Admin Modal */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Confirm Delete Hotel Administrator">
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Are you sure you want to delete administrator <span className="font-bold text-slate-900">{adminToDelete?.name}</span>?
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="text-slate-600"><span className="font-semibold text-slate-800">Email:</span> {adminToDelete?.email}</div>
            <div className="text-slate-600"><span className="font-semibold text-slate-800">Assigned Hotel:</span> {adminToDelete?.hotelName || 'Unassigned'}</div>
          </div>
          <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
            ⚠️ <strong>Warning:</strong> Deleting this administrator will revoke all access to this property and permanently delete their credentials.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDeleteAdmin}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>{deleting ? 'Deleting...' : 'Confirm Delete Administrator'}</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
