import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import Modal from '../../components/Modal';
import InvoiceModal from '../../components/InvoiceModal';
import { 
  Building, 
  BedDouble, 
  Star, 
  MapPin, 
  Calendar, 
  Users, 
  CheckCircle2, 
  CreditCard, 
  Sparkles, 
  Filter, 
  Check 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ExploreHotels() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialHotelId = searchParams.get('hotelId') || '';

  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(initialHotelId);
  const [selectedRoomType, setSelectedRoomType] = useState('all');
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [generatedBill, setGeneratedBill] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Booking Form State
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(
    new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [guests, setGuests] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [hotelsRes, roomsRes] = await Promise.all([
        api.get('/hotels'),
        api.get('/rooms')
      ]);
      if (hotelsRes.data.success) {
        setHotels(hotelsRes.data.data);
      }
      let serverRooms = roomsRes.data?.data || [];
      if (serverRooms.length > 0) {
        setRooms(serverRooms);
        try {
          localStorage.setItem('hotel_local_rooms', JSON.stringify(serverRooms));
        } catch (e) {}
      } else {
        try {
          const local = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
          if (Array.isArray(local) && local.length > 0) {
            setRooms(local);
          }
        } catch (e) {}
      }
    } catch (err) {
      console.error('Failed to load explore data:', err);
      try {
        const local = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
        if (Array.isArray(local) && local.length > 0) {
          setRooms(local);
        }
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openBookModal = (room) => {
    setSelectedRoom(room);
    setBookingSuccess(false);
    setBookingModalOpen(true);
  };

  // Calculate nights and price
  const calculateTotal = () => {
    if (!selectedRoom) return 0;
    const d1 = new Date(checkInDate);
    const d2 = new Date(checkOutDate);
    const diffDays = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));
    const roomCharge = diffDays * selectedRoom.pricePerNight;
    const gst = Math.round(roomCharge * 0.12);
    const serviceTax = Math.round(roomCharge * 0.05);
    const discount = 500;
    return {
      nights: diffDays,
      roomCharge,
      gst,
      serviceTax,
      discount,
      finalTotal: roomCharge + gst + serviceTax - discount
    };
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setSubmitting(true);

    const calc = calculateTotal();

    try {
      const payload = {
        hotelId: selectedRoom.hotelId?._id || selectedRoom.hotelId,
        roomId: selectedRoom._id,
        checkInDate,
        checkOutDate,
        totalNights: calc.nights,
        guests: Number(guests),
        specialRequests,
        pricePerNight: selectedRoom.pricePerNight,
        totalAmount: calc.roomCharge,
        paymentMethod
      };

      const res = await api.post('/bookings', payload);
      setSubmitting(false);

      if (res.data.success) {
        setBookingSuccess(true);
        setGeneratedBill(res.data.data.bill);

        // Immediately update room status to 'booked' in state
        setRooms(prev => prev.map(r => 
          (r._id === selectedRoom._id || String(r._id) === String(selectedRoom._id))
            ? { 
                ...r, 
                status: 'booked', 
                activeBooking: { 
                  checkInDate, 
                  checkOutDate, 
                  guestName: user?.name,
                  bookingNumber: res.data.data.booking?.bookingNumber || 'BK-CONFIRMED'
                } 
              }
            : r
        ));

        // Update local room status to booked immediately
        try {
          const localStored = JSON.parse(localStorage.getItem('hotel_local_rooms') || '[]');
          const updated = localStored.map(r => 
            (r._id === selectedRoom._id || String(r._id) === String(selectedRoom._id))
              ? { ...r, status: 'booked', activeBooking: { checkInDate, checkOutDate } }
              : r
          );
          localStorage.setItem('hotel_local_rooms', JSON.stringify(updated));
        } catch (e) {}

        // Confetti celebration
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        // Refresh rooms to show newly booked state from server
        fetchData();
      }
    } catch (err) {
      setSubmitting(false);
      const msg = err.response?.data?.message || 'Booking failed';
      if (err.response?.status === 401) {
        alert('Your login session has expired. Please log in again to book your room.');
        window.location.href = '/login';
      } else {
        alert(msg);
      }
    }
  };

  // Filter rooms
  let filteredRooms = rooms;
  if (selectedHotelId) {
    filteredRooms = filteredRooms.filter(r => 
      (r.hotelId?._id || r.hotelId) === selectedHotelId
    );
  }
  if (selectedRoomType !== 'all') {
    filteredRooms = filteredRooms.filter(r => r.type === selectedRoomType);
  }

  const calc = calculateTotal();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Explore Hotels & Available Rooms
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time live inventory of luxury rooms and suites ready for instant dynamic booking.
          </p>
        </div>
      </div>

      {/* Hotel & Type Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Building className="w-4 h-4 text-brand-600" />
            <span>Select Hotel:</span>
          </div>
          <select
            value={selectedHotelId}
            onChange={(e) => setSelectedHotelId(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Hotels Across Cities</option>
            {hotels.map(h => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.city})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-medium">
          {['all', 'Deluxe', 'Super Deluxe', 'Executive Suite', 'Presidential Suite'].map(type => (
            <button
              key={type}
              onClick={() => setSelectedRoomType(type)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                selectedRoomType === type
                  ? 'bg-slate-900 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type === 'all' ? 'All Room Types' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Available Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => {
          const isAvailable = room.status === 'available';

          return (
            <div
              key={room._id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={room.images?.[0] || 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'}
                    alt={`Room ${room.roomNumber}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-white text-xs font-bold">
                    Room #{room.roomNumber}
                  </div>
                  <div className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                    isAvailable ? 'bg-emerald-500 text-white' : (room.status === 'booked' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white')
                  }`}>
                    {isAvailable ? 'Available Now' : (room.status === 'booked' ? 'Booked' : (room.status === 'cleaning' ? 'Cleaning' : 'Occupied'))}
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                    {room.hotelName || room.hotelId?.name || 'Luxury Resort'}
                  </div>
                  <div className="flex justify-between items-start mt-1">
                    <h3 className="font-serif font-bold text-lg text-slate-900">
                      {room.type}
                    </h3>
                    <div className="text-right">
                      <span className="text-lg font-bold text-slate-900">₹{room.pricePerNight?.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 block font-medium">/ night</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                    {room.description || `${room.bedType} with scenic private balcony, marble bathroom, and 24/7 room service.`}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {room.amenities?.slice(0, 3).map((a, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Floor {room.floor} • Max {room.capacity} Guests
                </span>

                {isAvailable ? (
                  <button
                    onClick={() => openBookModal(room)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <span>Book Room</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold cursor-not-allowed"
                  >
                    {room.status === 'cleaning' 
                      ? 'Housekeeping in Progress' 
                      : (room.activeBooking?.checkOutDate 
                          ? `Booked (until ${new Date(room.activeBooking.checkOutDate).toLocaleDateString()})` 
                          : 'Booked')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking & Payment Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={bookingSuccess ? 'Booking Confirmed & Paid!' : `Book Room #${selectedRoom?.roomNumber} - ${selectedRoom?.type}`}
        maxWidth="max-w-2xl"
      >
        {bookingSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-serif font-bold text-slate-900">
              Reservation Confirmed & Bill Generated!
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Your room reservation has been processed and saved to MongoDB. A verified tax invoice has been generated instantly.
            </p>

            <div className="p-4 bg-slate-50 rounded-xl max-w-sm mx-auto text-xs space-y-1.5 text-left border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Number:</span>
                <span className="font-mono font-bold text-slate-900">{generatedBill?.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid:</span>
                <span className="font-bold text-emerald-600">₹{generatedBill?.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method:</span>
                <span className="font-medium text-slate-700">{paymentMethod}</span>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setBookingModalOpen(false);
                  setInvoiceModalOpen(true);
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                View & Print Tax Bill
              </button>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Check-In Date *
                </label>
                <input
                  type="date"
                  required
                  value={checkInDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Check-Out Date *
                </label>
                <input
                  type="date"
                  required
                  value={checkOutDate}
                  min={checkInDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Number of Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
                >
                  <option value={1}>1 Adult</option>
                  <option value={2}>2 Adults</option>
                  <option value={3}>3 Adults (Family)</option>
                  <option value={4}>4 Adults</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Credit Card">Credit Card (Visa / Mastercard / Amex)</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="UPI / QR">UPI / QR Code Scan</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Cash at Front Desk">Cash at Front Desk upon Arrival</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="e.g. Late check-in around 9 PM, high floor, quiet room..."
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>

            {/* Price Breakdown Calculation */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Room Rate (₹{selectedRoom?.pricePerNight?.toLocaleString()} × {calc.nights} nights):</span>
                <span>₹{calc.roomCharge?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (12%):</span>
                <span>₹{calc.gst?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service Tax (5%):</span>
                <span>₹{calc.serviceTax?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Special Promo Discount:</span>
                <span>- ₹{calc.discount?.toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm text-slate-900">
                <span>Total Amount Due:</span>
                <span className="text-brand-700 text-base">₹{calc.finalTotal?.toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>{submitting ? 'Processing Payment...' : `Pay ₹${calc.finalTotal?.toLocaleString()} & Confirm Booking`}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        bill={generatedBill}
      />
    </div>
  );
}
