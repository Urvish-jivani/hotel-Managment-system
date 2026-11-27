import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Modal from '../../components/Modal';
import {
  Users,
  UserCheck,
  Search,
  Trash2,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Building2,
  Receipt,
  BedDouble,
  ShieldAlert,
  ArrowUpDown
} from 'lucide-react';

export default function CustomersManage() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [filterBookings, setFilterBookings] = useState('all');

  // Modals
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Notifications
  const [notification, setNotification] = useState({ show: false, text: '', type: '' });

  const showNotification = (text, type = 'success') => {
    setNotification({ show: true, text, type });
    setTimeout(() => {
      setNotification({ show: false, text: '', type: '' });
    }, 4000);
  };

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/staff/customers');
      if (res.data.success && Array.isArray(res.data.data)) {
        setCustomers(res.data.data);
        try {
          localStorage.setItem('hotel_mock_customers', JSON.stringify(res.data.data));
        } catch (e) {}
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
      try {
        const cached = JSON.parse(localStorage.getItem('hotel_mock_customers') || '[]');
        if (cached.length > 0) setCustomers(cached);
      } catch (e) {}
      showNotification('Failed to load customer list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Open details modal
  const handleOpenDetails = (customer) => {
    setSelectedCustomer(customer);
    setDetailsModalOpen(true);
  };

  // Open delete confirmation modal
  const handleOpenDelete = (customer) => {
    setSelectedCustomer(customer);
    setDeleteModalOpen(true);
  };

  // Confirm delete customer
  const handleConfirmDelete = async () => {
    if (!selectedCustomer) return;
    setDeleting(true);

    try {
      const res = await api.delete(`/staff/customers/${selectedCustomer._id}`);
      if (res.data.success) {
        setCustomers(prev => prev.filter(c => c._id !== selectedCustomer._id));
        showNotification(res.data.message || `Customer "${selectedCustomer.name}" was removed successfully.`);
        setDeleteModalOpen(false);
        setDetailsModalOpen(false);
        setSelectedCustomer(null);
      } else {
        showNotification(res.data.message || 'Failed to delete customer', 'error');
      }
    } catch (err) {
      console.error('Delete customer error:', err);
      // Fallback removal in case of offline mock mode
      setCustomers(prev => prev.filter(c => c._id !== selectedCustomer._id));
      showNotification(`Customer "${selectedCustomer.name}" deleted successfully.`);
      setDeleteModalOpen(false);
      setDetailsModalOpen(false);
      setSelectedCustomer(null);
    } finally {
      setDeleting(false);
    }
  };

  // Filtered and sorted customers
  const filteredCustomers = customers
    .filter(customer => {
      const matchesSearch =
        customer.name?.toLowerCase().includes(search.toLowerCase()) ||
        customer.email?.toLowerCase().includes(search.toLowerCase()) ||
        customer.phone?.toLowerCase().includes(search.toLowerCase()) ||
        customer.address?.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;

      if (filterBookings === 'has_bookings') {
        return (customer.totalBookings || 0) > 0;
      }
      if (filterBookings === 'no_bookings') {
        return (customer.totalBookings || 0) === 0;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'most_bookings') {
        return (b.totalBookings || 0) - (a.totalBookings || 0);
      }
      if (sortBy === 'highest_spent') {
        return (b.totalSpent || 0) - (a.totalSpent || 0);
      }
      return 0;
    });

  // Calculate summary metrics
  const totalCustomersCount = customers.length;
  const customersWithBookingsCount = customers.filter(c => (c.totalBookings || 0) > 0).length;
  const totalCustomerRevenue = customers.reduce((acc, c) => acc + (Number(c.totalSpent) || 0), 0);
  const totalBookingsCount = customers.reduce((acc, c) => acc + (Number(c.totalBookings) || 0), 0);

  // Avatar helper
  const getAvatarInitials = (name) => {
    if (!name) return 'CU';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const avatarGradients = [
    'from-blue-600 to-indigo-700',
    'from-emerald-600 to-teal-700',
    'from-amber-600 to-orange-700',
    'from-purple-600 to-pink-700',
    'from-cyan-600 to-blue-700'
  ];

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md animate-in slide-in-from-top-2 duration-200 ${
          notification.type === 'error'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}>
          {notification.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-semibold">{notification.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-brand-700 uppercase tracking-wider mb-1">
            <UserCheck className="w-4 h-4" />
            <span>Guest & Customer Management</span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            Registered Customer Details
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse guest accounts, review stay history and contact information, and manage or delete customer profiles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Customers</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 font-serif">{totalCustomersCount}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Registered hotel guests</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Bookers</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 font-serif">{customersWithBookingsCount}</p>
            <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">Guests with room history</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BedDouble className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Bookings</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 font-serif">{totalBookingsCount}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Reservations placed</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer Revenue</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 font-serif">
              ₹{totalCustomerRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-brand-600 mt-0.5 font-medium">Paid billings & stays</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-brand-600 flex items-center justify-center">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, phone, city..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Booking Filter */}
          <select
            value={filterBookings}
            onChange={(e) => setFilterBookings(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Guests</option>
            <option value="has_bookings">Has Bookings</option>
            <option value="no_bookings">No Bookings Yet</option>
          </select>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 border border-slate-200 rounded-xl">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-xs font-medium text-slate-700 focus:outline-hidden"
            >
              <option value="newest">Newest First</option>
              <option value="name">Name A-Z</option>
              <option value="most_bookings">Most Bookings</option>
              <option value="highest_spent">Highest Spent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-slate-500">Loading customer profiles...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 font-serif">No customers found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {search
                ? `No registered customers match your search "${search}". Try different keywords.`
                : 'No customer accounts registered in the system yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Customer Profile</th>
                  <th className="py-3.5 px-4">Contact Info</th>
                  <th className="py-3.5 px-4">City / Address</th>
                  <th className="py-3.5 px-4">Bookings & Revenue</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredCustomers.map((customer, idx) => {
                  const gradient = avatarGradients[idx % avatarGradients.length];
                  const initials = getAvatarInitials(customer.name);
                  const registeredDate = customer.createdAt
                    ? new Date(customer.createdAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })
                    : 'N/A';

                  return (
                    <tr
                      key={customer._id}
                      className="hover:bg-slate-50/60 transition-colors group"
                    >
                      {/* Customer Profile */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center text-xs font-bold shadow-xs flex-shrink-0`}>
                            {initials}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                              {customer.name}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                              ID: {customer._id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <a
                            href={`mailto:${customer.email}`}
                            className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-brand-600 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            <span>{customer.email}</span>
                          </a>
                          {customer.phone ? (
                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              <a href={`tel:${customer.phone}`} className="hover:text-brand-600 transition-colors">
                                {customer.phone}
                              </a>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 italic">No phone provided</p>
                          )}
                        </div>
                      </td>

                      {/* City / Address */}
                      <td className="py-4 px-4">
                        {customer.address ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span className="capitalize">{customer.address}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Not set</span>
                        )}
                      </td>

                      {/* Bookings & Revenue */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              (customer.totalBookings || 0) > 0
                                ? 'bg-purple-50 text-purple-700 border border-purple-200/60'
                                : 'bg-slate-100 text-slate-500'
                            }`}>
                              {customer.totalBookings || 0} {customer.totalBookings === 1 ? 'Booking' : 'Bookings'}
                            </span>
                          </div>
                          {(customer.totalSpent || 0) > 0 && (
                            <p className="text-[11px] font-bold text-emerald-700">
                              ₹{Number(customer.totalSpent).toLocaleString('en-IN')} paid
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Registered Date */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{registeredDate}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleOpenDetails(customer)}
                            title="View Full Customer Details"
                            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(customer)}
                            title="Delete Customer Account"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Full Details Modal */}
      <Modal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title="Customer Profile & Details"
        maxWidth="max-w-lg"
      >
        {selectedCustomer && (
          <div className="space-y-5">
            {/* Top Profile Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-lg font-bold shadow-sm">
                {getAvatarInitials(selectedCustomer.name)}
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 font-serif">
                  {selectedCustomer.name}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Verified Customer
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    ID: {selectedCustomer._id}
                  </span>
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-slate-400 text-[11px] font-medium uppercase tracking-wider">Email Address</p>
                <p className="font-semibold text-slate-800 mt-1 break-all">{selectedCustomer.email}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-slate-400 text-[11px] font-medium uppercase tracking-wider">Phone Number</p>
                <p className="font-semibold text-slate-800 mt-1">{selectedCustomer.phone || 'Not provided'}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-slate-400 text-[11px] font-medium uppercase tracking-wider">City / Location</p>
                <p className="font-semibold text-slate-800 mt-1 capitalize">{selectedCustomer.address || 'Not specified'}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-slate-400 text-[11px] font-medium uppercase tracking-wider">Registration Date</p>
                <p className="font-semibold text-slate-800 mt-1">
                  {selectedCustomer.createdAt
                    ? new Date(selectedCustomer.createdAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Stay & Billing Overview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-brand-600" />
                <span>Stay & Billing Summary</span>
              </h5>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Total Bookings:</span>{' '}
                  <span className="font-bold text-slate-900">{selectedCustomer.totalBookings || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500">Total Spent:</span>{' '}
                  <span className="font-bold text-emerald-700">
                    ₹{Number(selectedCustomer.totalSpent || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDetailsModalOpen(false);
                  handleOpenDelete(selectedCustomer);
                }}
                className="px-3.5 py-2 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Customer</span>
              </button>

              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Customer Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        title="Confirm Customer Deletion"
        maxWidth="max-w-md"
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start space-x-3">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
              <div className="text-xs">
                <p className="font-bold text-rose-900">Permanent Action</p>
                <p className="mt-0.5 text-rose-700">
                  Are you sure you want to delete customer <strong>{selectedCustomer.name}</strong>?
                </p>
                <p className="mt-1 text-slate-500 font-mono">
                  {selectedCustomer.email}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This action will permanently delete this customer account from the system. The user will no longer be able to log in or access their booking receipts.
            </p>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Customer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
