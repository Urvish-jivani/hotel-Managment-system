import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import InvoiceModal from '../../components/InvoiceModal';
import { 
  CalendarCheck, 
  Receipt, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Eye, 
  MapPin, 
  Star 
} from 'lucide-react';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const [bkRes, billRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/bills')
      ]);
      if (bkRes.data.success) setBookings(bkRes.data.data);
      if (billRes.data.success) setBills(billRes.data.data);
    } catch (err) {
      console.error('Failed to load guest bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleOpenBill = (bookingId) => {
    const bill = bills.find(b => 
      b.bookingId === bookingId || 
      b.bookingId?._id === bookingId || 
      String(b.bookingId) === String(bookingId) ||
      String(b.bookingId?._id) === String(bookingId)
    );
    if (bill) {
      setSelectedBill(bill);
      setInvoiceModalOpen(true);
    } else {
      const booking = bookings.find(b => b._id === bookingId || String(b._id) === String(bookingId));
      if (booking) {
        const stableInvNum = booking.invoiceNumber || `INV-${new Date(booking.createdAt || Date.now()).getFullYear()}-${String(booking.bookingNumber || booking._id).replace(/\D/g, '').slice(-4) || '1001'}`;
        setSelectedBill({
          invoiceNumber: stableInvNum,
          bookingId: booking._id,
          hotelName: booking.hotelName || 'Royal dine',
          hotelAddress: booking.hotelCity ? `${booking.hotelCity}, India` : 'Dumas, Surat, India',
          customerName: user?.name,
          customerEmail: user?.email,
          customerPhone: user?.phone,
          roomNumber: booking.roomNumber || '101',
          roomType: booking.roomType || 'Deluxe',
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate,
          totalNights: booking.totalNights || 1,
          roomCharges: booking.totalAmount,
          gst: Math.round(booking.totalAmount * 0.12),
          serviceTax: Math.round(booking.totalAmount * 0.05),
          discount: 500,
          totalAmount: Math.round(booking.totalAmount * 1.17) - 500,
          paymentMethod: booking.paymentMethod || 'Credit Card',
          paymentStatus: 'paid',
          paidAt: booking.createdAt
        });
        setInvoiceModalOpen(true);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            My Bookings & Bill History
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View all your past and active hotel reservations, payment status, and download tax invoices.
          </p>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {bookings.map((b) => {
          const isConfirmed = b.status === 'confirmed';
          const isCheckedIn = b.status === 'checked_in';

          return (
            <div
              key={b._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">#{b.bookingNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    isConfirmed ? 'bg-blue-100 text-blue-800' : (isCheckedIn ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700')
                  }`}>
                    {b.status?.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-lg font-serif font-bold text-slate-900">
                  {b.hotelName || 'Luxury Hotel Resort'}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-600" />
                  Room #{b.roomNumber || '101'} • {b.roomType || 'Deluxe Room'}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
                  <div>
                    <span className="text-slate-400">Check-in:</span>{' '}
                    <span className="font-semibold text-slate-800">{new Date(b.checkInDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Check-out:</span>{' '}
                    <span className="font-semibold text-slate-800">{new Date(b.checkOutDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Duration:</span>{' '}
                    <span className="font-semibold text-slate-800">{b.totalNights || 1} Nights</span>
                  </div>
                </div>
              </div>

              {/* Amount and View Bill Button */}
              <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 gap-3">
                <div className="text-left md:text-right">
                  <span className="text-xs text-slate-400 block font-medium">Total Paid</span>
                  <span className="text-xl font-bold text-slate-900">₹{b.totalAmount?.toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/customer/feedback?hotelId=${b.hotelId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>Rate Stay</span>
                  </Link>

                  <button
                    onClick={() => handleOpenBill(b._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    <Receipt className="w-4 h-4 text-amber-400" />
                    <span>View / Print Bill</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        bill={selectedBill}
      />
    </div>
  );
}
