import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/Modal';
import { 
  ShieldCheck, 
  UserPlus, 
  Building, 
  Mail, 
  Phone, 
  Lock, 
  Check, 
  AlertCircle, 
  User, 
  MapPin, 
  Calendar,
  Trash2
} from 'lucide-react';

export default function AdminsManage() {
  const [admins, setAdmins] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    hotelId: ''
  });

  const fetchData = async () => {
    try {
      const [adminsRes, hotelsRes] = await Promise.all([
        api.get('/staff/admins'),
        api.get('/hotels')
      ]);
      if (adminsRes.data.success) {
        setAdmins(adminsRes.data.data);
      }
      if (hotelsRes.data.success) {
        setHotels(hotelsRes.data.data);
        if (hotelsRes.data.data.length > 0 && !formData.hotelId) {
          setFormData(prev => ({ ...prev, hotelId: hotelsRes.data.data[0]._id }));
        }
      }
    } catch (err) {
      console.error('Failed to load admins & hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', {
        ...formData,
        role: 'admin'
      });
      if (res.data.success) {
        setMessage({ text: `New Hotel Administrator "${formData.name}" created successfully!`, type: 'success' });
        setModalOpen(false);
        fetchData();
        setFormData({ name: '', email: '', password: '', phone: '', hotelId: hotels[0]?._id || '' });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to create admin', type: 'error' });
    }
  };

  const handleDeleteClick = (admin) => {
    setAdminToDelete(admin);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Hotel Administrators Registry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage, assign, create, or delete hotel managers and their authorized properties.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create Hotel Admin</span>
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-xs font-medium flex items-center gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Admins Grid or Empty State */}
      {admins.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-serif font-bold text-slate-800">
            No Hotel Administrators Registered
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Click "Create Hotel Admin" above or register new hotel admins through the onboarding portal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {admins.map((admin) => (
            <div
              key={admin._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                      {admin.name?.[0] || 'A'}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{admin.name}</h3>
                      <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Hotel Admin</span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Active
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Assigned Property</span>
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-brand-600" />
                      <span>{admin.hotelName || admin.hotelId?.name || 'Assigned Hotel'}</span>
                    </div>
                    {(admin.hotelCity || admin.hotelId?.city) && (
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{admin.hotelCity || admin.hotelId?.city}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 text-slate-600 space-y-1 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-slate-800">{admin.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{admin.phone || '+91 98000 00000'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono text-[10px]">ID: {String(admin._id).substring(0, 8)}...</span>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(admin)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors border border-rose-200"
                  title="Delete Hotel Administrator"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Admin</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Admin Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Hotel Administrator">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Select Hotel Property *
            </label>
            <select
              value={formData.hotelId}
              onChange={(e) => setFormData({ ...formData, hotelId: e.target.value })}
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
            >
              {hotels.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Admin Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Prashant Yadav"
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Login Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="prashant.yadav@hotel.com"
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Default: admin123"
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98000 00000"
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs"
            >
              Create Administrator
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Admin Confirmation Modal */}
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
            ⚠️ <strong>Warning:</strong> This action will permanently remove this administrator from the database and revoke all managerial access to this hotel property.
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
              onClick={confirmDelete}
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
