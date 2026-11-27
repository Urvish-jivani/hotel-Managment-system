import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/Modal';
import { 
  Building, 
  Plus, 
  Pencil, 
  Trash2, 
  Star, 
  MapPin, 
  Mail, 
  Phone, 
  DollarSign, 
  Check, 
  AlertCircle 
} from 'lucide-react';

export default function HotelsList() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editHotel, setEditHotel] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    city: '',
    address: '',
    starRating: 4,
    contactEmail: '',
    contactPhone: '',
    monthlyRevenue: '',
    description: '',
    image: ''
  });

  const fetchHotels = async () => {
    try {
      const res = await api.get('/hotels');
      if (res.data.success) {
        setHotels(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const openAddModal = () => {
    setEditHotel(null);
    setFormData({
      name: '',
      code: 'HTL-' + Math.floor(100 + Math.random() * 900),
      city: '',
      address: '',
      starRating: 4,
      contactEmail: '',
      contactPhone: '',
      monthlyRevenue: '500000',
      description: '',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
    });
    setModalOpen(true);
  };

  const openEditModal = (hotel) => {
    setEditHotel(hotel);
    setFormData({
      name: hotel.name,
      code: hotel.code,
      city: hotel.city,
      address: hotel.address,
      starRating: hotel.starRating,
      contactEmail: hotel.contactEmail,
      contactPhone: hotel.contactPhone,
      monthlyRevenue: hotel.monthlyRevenue,
      description: hotel.description || '',
      image: hotel.images?.[0] || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        monthlyRevenue: Number(formData.monthlyRevenue) || 0,
        starRating: Number(formData.starRating) || 4,
        images: formData.image ? [formData.image] : undefined
      };

      if (editHotel) {
        // Update existing hotel
        const res = await api.put(`/hotels/${editHotel._id}`, payload);
        if (res.data.success) {
          setMessage({ text: 'Hotel updated successfully!', type: 'success' });
        }
      } else {
        // Insert new hotel
        const res = await api.post('/hotels', payload);
        if (res.data.success) {
          setMessage({ text: 'New Hotel created successfully!', type: 'success' });
        }
      }
      setModalOpen(false);
      fetchHotels();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Operation failed', type: 'error' });
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will delete all its rooms.`)) {
      try {
        const res = await api.delete(`/hotels/${id}`);
        if (res.data.success) {
          setHotels(prev => prev.filter(h => h._id !== id));
          setMessage({ text: `Hotel "${name}" deleted successfully!`, type: 'success' });
          fetchHotels();
          setTimeout(() => setMessage({ text: '', type: '' }), 4000);
        }
      } catch (err) {
        setMessage({ text: 'Failed to delete hotel', type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Hotel Properties Directory
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Insert, update, or remove hotels managed in your multi-chain portfolio.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Insert New Hotel</span>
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

      {/* Hotels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotels.map((hotel) => (
          <div
            key={hotel._id}
            className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 overflow-hidden">
                <img
                  src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'}
                  alt={hotel.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded text-white text-[10px] font-bold">
                  {hotel.code}
                </div>
                <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded text-amber-500 text-[10px] font-bold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {hotel.starRating} Stars
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-serif font-bold text-base text-slate-900 truncate">
                  {hotel.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPin className="w-3 h-3 text-brand-600" />
                  <span>{hotel.address}, {hotel.city}</span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Monthly Revenue</span>
                    <span className="font-bold text-emerald-600">₹{(hotel.monthlyRevenue || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Revenue</span>
                    <span className="font-bold text-slate-800">₹{(hotel.totalRevenue || 0).toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-slate-400" />
                    <span>{hotel.contactEmail}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{hotel.contactPhone}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end space-x-2">
              <button
                onClick={() => openEditModal(hotel)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors flex items-center gap-1"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(hotel._id, hotel.name)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Hotel Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editHotel ? `Update Hotel: ${editHotel.name}` : 'Insert New Hotel Property'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Hotel Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Grand Regal Palace"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Hotel Code / Short Identifier
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g. GRP-DEL"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. New Delhi, Mumbai, Goa"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Star Rating (1 - 5)
              </label>
              <select
                value={formData.starRating}
                onChange={(e) => setFormData({ ...formData, starRating: Number(e.target.value) })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 bg-white"
              >
                <option value={3}>3 Star Standard</option>
                <option value={4}>4 Star Luxury</option>
                <option value={5}>5 Star Ultra-Luxury</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Address *
            </label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 15 Heritage Boulevard, Diplomatic Enclave"
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                placeholder="hotel@hospitality.com"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Contact Phone *
              </label>
              <input
                type="text"
                required
                value={formData.contactPhone}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                placeholder="+91 98112 34567"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Monthly Income / Target (₹)
              </label>
              <input
                type="number"
                value={formData.monthlyRevenue}
                onChange={(e) => setFormData({ ...formData, monthlyRevenue: e.target.value })}
                placeholder="e.g. 1500000"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Cover Photo URL
              </label>
              <input
                type="url"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe amenities, location highlights, and hospitality experience..."
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500"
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
              {editHotel ? 'Save Changes' : 'Insert Hotel'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
