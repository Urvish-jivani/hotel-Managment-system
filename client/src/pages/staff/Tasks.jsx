import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  CheckSquare, 
  Sparkles, 
  BedDouble, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Lock,
  Calendar,
  UserCheck,
  ShieldCheck
} from 'lucide-react';

export default function StaffTasks() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchRooms = async () => {
    try {
      const res = await api.get('/rooms');
      if (res.data.success) {
        setRooms(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load rooms for tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleMarkCleaned = async (roomId, roomNumber) => {
    try {
      const res = await api.put(`/rooms/${roomId}`, { status: 'available' });
      if (res.data.success) {
        setMessage({ text: `Room #${roomNumber} verified, cleaned, and made Available for new reservations!`, type: 'success' });
        fetchRooms();
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update room', type: 'error' });
    }
  };

  const handleMarkForCleaning = async (roomId, roomNumber) => {
    try {
      const res = await api.put(`/rooms/${roomId}`, { status: 'cleaning' });
      if (res.data.success) {
        setMessage({ text: `Room #${roomNumber} flagged for housekeeping sanitization!`, type: 'success' });
        fetchRooms();
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update room', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-3">Loading housekeeping duties...</p>
      </div>
    );
  }

  const cleaningRoomsCount = rooms.filter(r => r.status === 'cleaning').length;
  const bookedRoomsCount = rooms.filter(r => r.status === 'booked').length;
  const availableRoomsCount = rooms.filter(r => r.status === 'available').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Room Service & Housekeeping Duties
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time room occupancy and sanitization workflow. Occupied rooms remain locked until check-out date.
          </p>
        </div>

        {/* Quick Stats Pills */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 font-bold border border-amber-200">
            🧹 {cleaningRoomsCount} Need Cleaning
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-100 text-blue-800 font-bold border border-blue-200">
            🔒 {bookedRoomsCount} Occupied
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
            ✓ {availableRoomsCount} Ready
          </span>
        </div>
      </div>

      {message.text && (
        <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
          message.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Task Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => {
          const isCleaning = room.status === 'cleaning';
          const isAvailable = room.status === 'available';
          const isBooked = room.status === 'booked';
          const activeBooking = room.activeBooking;

          return (
            <div
              key={room._id}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all ${
                isCleaning 
                  ? 'border-amber-400 ring-2 ring-amber-200/60 bg-amber-50/20' 
                  : (isBooked ? 'border-blue-200 bg-slate-50/40' : 'border-slate-200/80')
              }`}
            >
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-slate-900">Room #{room.roomNumber}</span>
                    <span className="text-[11px] text-slate-500 block">{room.type} • Floor {room.floor}</span>
                  </div>

                  {/* Dynamic Status Badge */}
                  {isBooked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200">
                      <Lock className="w-3 h-3 text-rose-600" />
                      Booked / Occupied
                    </span>
                  ) : isCleaning ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      Needs Cleaning
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Available
                    </span>
                  )}
                </div>

                {/* Occupied State Details */}
                {isBooked && (
                  <div className="mt-4 p-3 bg-blue-50/90 rounded-xl border border-blue-200 text-xs space-y-1.5 text-blue-900">
                    <div className="flex items-center justify-between font-bold">
                      <span>Guest: {activeBooking?.guestName || 'Residing Guest'}</span>
                      <span className="text-[10px] bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">
                        {activeBooking?.totalNights || 1} Night(s)
                      </span>
                    </div>
                    {activeBooking?.checkOutDate && (
                      <div className="text-[11px] text-blue-700 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        <span>Check-out Date: <strong>{new Date(activeBooking.checkOutDate).toLocaleDateString()}</strong></span>
                      </div>
                    )}
                    <p className="text-[10px] text-blue-600 font-semibold pt-1 border-t border-blue-200 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-blue-500 flex-shrink-0" />
                      <span>Guest staying. Cleaning locked until check-out date.</span>
                    </p>
                  </div>
                )}

                {/* Cleaning State Details */}
                {isCleaning && (
                  <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1.5 text-amber-900">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Checkout Complete • Housekeeping Required</span>
                    </div>
                    <ul className="text-[11px] text-amber-700 space-y-0.5 list-disc list-inside">
                      <li>Change bedsheets, linens & pillow covers</li>
                      <li>Disinfect bathroom and high-touch surfaces</li>
                      <li>Restock fresh bath towels & amenities</li>
                    </ul>
                  </div>
                )}

                {/* Available State Details */}
                {isAvailable && (
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                      <span>Bed Configuration: {room.bedType}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Sanitization verified. Ready for new guests.</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons according to Lifecycle */}
              <div className="mt-5 pt-3 border-t border-slate-100">
                {isBooked ? (
                  <button
                    disabled
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed flex items-center justify-center gap-1.5"
                    title="Room is occupied by guest. Cleaning is not permitted until check-out."
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Cleaning Locked (Occupied until {activeBooking?.checkOutDate ? new Date(activeBooking.checkOutDate).toLocaleDateString() : 'checkout'})</span>
                  </button>
                ) : isCleaning ? (
                  <button
                    onClick={() => handleMarkCleaned(room._id, room.roomNumber)}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark as Cleaned & Make Available</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleMarkForCleaning(room._id, room.roomNumber)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Request Pre-Arrival Inspection</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
