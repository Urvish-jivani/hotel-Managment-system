import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Modal from '../../components/Modal';
import { 
  BedDouble, 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  AlertCircle, 
  Search, 
  Filter, 
  Image, 
  Wifi, 
  Tv, 
  Sparkles 
} from 'lucide-react';

export default function RoomsManage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    roomNumber: '',
    type: 'Deluxe',
    pricePerNight: 8500,
    floor: 1,
    capacity: 2,
    bedType: 'King Bed',
    sizeSqFt: 450,
    status: 'available',
    description: '',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
  });

  const fetchRooms = async () => {
    try {
      const hotelId = user?.hotelId || '';
      const res = await api.get(`/rooms?hotelId=${hotelId}`);
      if (res.data.success) {
        let serverRooms = res.data.data || [];
        // Ensure local persisted rooms are merged so zero rooms are ever lost
        try {
          const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
          if (localStored.length > 0) {
            const serverMap = new Map(serverRooms.map(r => [String(r._id), r]));
            const updatedLocal = localStored.map(lr => {
              const sr = serverMap.get(String(lr._id));
              return sr ? { ...lr, status: sr.status, activeBooking: sr.activeBooking } : lr;
            });
            localStorage.setItem('hotel_local_rooms', JSON.stringify(updatedLocal));

            const serverIds = new Set(serverRooms.map(r => String(r._id)));
            localStored.forEach(lr => {
              if (!serverIds.has(String(lr._id))) {
                serverRooms.push(lr);
              }
            });
          }
        } catch (e) {}
        setRooms(serverRooms);
      }
    } catch (err) {
      console.error('Failed to load rooms:', err);
      try {
        const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
        if (localStored.length > 0) setRooms(localStored);
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [user]);

  const openAddModal = () => {
    setEditRoom(null);
    setFormData({
      roomNumber: `${Math.floor(100 + Math.random() * 899)}`,
      type: 'Deluxe',
      pricePerNight: 8500,
      floor: 1,
      capacity: 2,
      bedType: 'King Bed',
      sizeSqFt: 450,
      status: 'available',
      description: 'Lavish contemporary room equipped with ultra-comfort bed and garden view.',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'
    });
    setModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      type: room.type,
      pricePerNight: room.pricePerNight,
      floor: room.floor,
      capacity: room.capacity,
      bedType: room.bedType,
      sizeSqFt: room.sizeSqFt || 400,
      status: room.status || 'available',
      description: room.description || '',
      image: room.images?.[0] || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const targetHotelId = user?.hotelId || 'hotel_1795798474423';
      const payload = {
        ...formData,
        hotelId: targetHotelId,
        pricePerNight: Number(formData.pricePerNight),
        floor: Number(formData.floor),
        capacity: Number(formData.capacity),
        status: formData.status || 'available',
        images: formData.image ? [formData.image] : undefined
      };

      if (editRoom) {
        const res = await api.put(`/rooms/${editRoom._id}`, payload);
        if (res.data.success) {
          setMessage({ text: 'Room details updated successfully!', type: 'success' });
          try {
            const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
            const updated = localStored.map(r => r._id === editRoom._id ? { ...r, ...payload, ...res.data.data } : r);
            localStorage.setItem('hotel_local_rooms', JSON.stringify(updated));
          } catch (e) {}
        }
      } else {
        const res = await api.post('/rooms', payload);
        if (res.data.success) {
          setMessage({ text: 'New Room created and added to inventory!', type: 'success' });
          const newRoom = res.data.data || { _id: 'room_' + Date.now(), ...payload };
          try {
            const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
            localStored.push(newRoom);
            localStorage.setItem('hotel_local_rooms', JSON.stringify(localStored));
          } catch (e) {}
        }
      }
      setModalOpen(false);
      fetchRooms();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Operation failed', type: 'error' });
    }
  };

  const handleDelete = async (id, roomNum) => {
    if (window.confirm(`Delete Room #${roomNum}?`)) {
      try {
        const res = await api.delete(`/rooms/${id}`);
        if (res.data.success) {
          setRooms(prev => prev.filter(r => r._id !== id));
          try {
            const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
            const updated = localStored.filter(r => r._id !== id && String(r._id) !== String(id));
            localStorage.setItem('hotel_local_rooms', JSON.stringify(updated));
          } catch (e) {}
          setMessage({ text: `Room #${roomNum} deleted!`, type: 'success' });
          fetchRooms();
          setTimeout(() => setMessage({ text: '', type: '' }), 4000);
        }
      } catch (err) {
        setMessage({ text: 'Failed to delete room', type: 'error' });
      }
    }
  };

  const filteredRooms = statusFilter === 'all'
    ? rooms
    : rooms.filter(r => r.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Room Inventory Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Add new room details, configure nightly pricing, monitor availability status, and manage amenities.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Room</span>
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

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {[
          { id: 'all', label: 'All Rooms', count: rooms.length },
          { id: 'available', label: 'Available Now', count: rooms.filter(r => r.status === 'available').length },
          { id: 'booked', label: 'Booked / Occupied', count: rooms.filter(r => r.status === 'booked').length },
          { id: 'cleaning', label: 'Housekeeping / Cleaning', count: rooms.filter(r => r.status === 'cleaning').length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              statusFilter === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label} <span className="ml-1 opacity-75">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => {
          const statusBadge = {
            available: { bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: 'Available' },
            booked: { bg: 'bg-rose-100 text-rose-800 border-rose-200', label: 'Booked' },
            cleaning: { bg: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Cleaning' },
            maintenance: { bg: 'bg-slate-100 text-slate-800 border-slate-200', label: 'Maintenance' }
          }[room.status] || { bg: 'bg-slate-100 text-slate-700', label: room.status };

          return (
            <div
              key={room._id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={room.images?.[0] || 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'}
                    alt={`Room ${room.roomNumber}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-white text-xs font-bold">
                    Room #{room.roomNumber}
                  </div>
                  <div className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${statusBadge.bg}`}>
                    {statusBadge.label}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 block">
                        Floor {room.floor} • {room.capacity} Guests
                      </span>
                      <h3 className="font-serif font-bold text-base text-slate-900 mt-0.5">
                        {room.type}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-bold text-slate-900">₹{room.pricePerNight?.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 block">/ night</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                    {room.description || `${room.bedType} with luxury attached bath and modern comfort.`}
                  </p>

                  {room.status === 'booked' && (
                    <div className="mt-3 p-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800">
                      <span className="font-bold">Booked / Occupied:</span> {room.activeBooking?.guestName ? `${room.activeBooking.guestName} (Check-out: ${new Date(room.activeBooking.checkOutDate).toLocaleDateString()})` : 'Reserved'}
                    </div>
                  )}

                  {room.status === 'cleaning' && (
                    <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 font-medium flex items-center gap-1">
                      <span>🧹 Checkout Complete • Housekeeping in progress</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1 mt-3">
                    {room.amenities?.slice(0, 3).map((a, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">Bed: {room.bedType}</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openEditModal(room)}
                    className="p-1.5 rounded-lg text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
                    title="Edit Room"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(room._id, room.roomNumber)}
                    className="p-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                    title="Delete Room"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Room Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRoom ? `Update Room #${editRoom.roomNumber}` : 'Add Room to Inventory'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Room Number *
              </label>
              <input
                type="text"
                required
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                placeholder="e.g. 101, 204"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Room Category / Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Deluxe">Deluxe Room</option>
                <option value="Super Deluxe">Super Deluxe Room</option>
                <option value="Executive Suite">Executive Suite</option>
                <option value="Presidential Suite">Presidential Suite</option>
                <option value="Family Suite">Family Suite</option>
                <option value="Standard">Standard Single</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Price Per Night (₹) *
              </label>
              <input
                type="number"
                required
                value={formData.pricePerNight}
                onChange={(e) => setFormData({ ...formData, pricePerNight: e.target.value })}
                placeholder="8500"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Floor Number
              </label>
              <input
                type="number"
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Max Capacity
              </label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Bed Configuration
              </label>
              <select
                value={formData.bedType}
                onChange={(e) => setFormData({ ...formData, bedType: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
              >
                <option value="King Bed">King Bed</option>
                <option value="Queen Bed">Queen Bed</option>
                <option value="Twin Beds">Twin Beds</option>
                <option value="Double King">Double King</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Current Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
              >
                <option value="available">Available for Booking</option>
                <option value="booked">Booked / Occupied</option>
                <option value="cleaning">Under Housekeeping</option>
                <option value="maintenance">Under Maintenance</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Room Photo URL
            </label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              {editRoom ? 'Save Changes' : 'Add Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
