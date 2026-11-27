import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/StatsCard';
import InvoiceModal from '../../components/InvoiceModal';
import { 
  Compass, 
  CalendarCheck, 
  Receipt, 
  Star, 
  MapPin, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Eye, 
  Building 
} from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        const [bkRes, billRes] = await Promise.all([
          api.get('/bookings'),
          api.get('/bills')
        ]);
        if (bkRes.data.success) setBookings(bkRes.data.data);
        if (billRes.data.success) setBills(billRes.data.data);
      } catch (err) {
        console.error('Failed to load guest data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomerData();
  }, [user]);

  const openBill = (billId) => {
    const target = bills.find(b => 
      b._id === billId || 
      b.bookingId === billId ||
      String(b.bookingId) === String(billId) ||
      String(b.bookingId?._id) === String(billId)
    );
    if (target) {
      setSelectedBill(target);
      setInvoiceModalOpen(true);
    }
  };

  const upcomingBooking = bookings.find(b => b.status === 'confirmed' || b.status === 'checked_in') || bookings[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 mb-2">
            <Compass className="w-3.5 h-3.5" />
            Guest Club Portal
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Explore world-class hotels, book rooms dynamically, and access your verified tax invoices.
          </p>
        </div>

        <Link
          to="/customer/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Browse Available Rooms</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatsCard
          title="Total Reservations"
          value={bookings.length}
          subtitle="Lifetime hotel bookings"
          icon={CalendarCheck}
          color="amber"
        />
        <StatsCard
          title="Generated Invoices"
          value={bills.length}
          subtitle="Tax receipts available"
          icon={Receipt}
          color="green"
        />
        <StatsCard
          title="GrandStay Membership"
          value="VIP Elite"
          subtitle="Complimentary Wi-Fi & Lounge access"
          icon={Star}
          color="purple"
        />
      </div>

      {/* Active / Latest Reservation Spotlight */}
      {upcomingBooking ? (
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30 mb-3">
                <CheckCircle2 className="w-3 h-3" />
                Active Reservation: #{upcomingBooking.bookingNumber}
              </div>
              <h2 className="text-2xl font-serif font-bold tracking-tight">
                {upcomingBooking.hotelName || 'Reserved Hotel Property'}
              </h2>
              <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                Room #{upcomingBooking.roomNumber} • {upcomingBooking.roomType || 'Deluxe Suite'}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Check-In</span>
                  <span className="font-semibold text-white">{new Date(upcomingBooking.checkInDate).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Check-Out</span>
                  <span className="font-semibold text-white">{new Date(upcomingBooking.checkOutDate).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Duration</span>
                  <span className="font-semibold text-white">{upcomingBooking.totalNights || 1} Night(s)</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Paid</span>
                  <span className="font-semibold text-amber-300">₹{upcomingBooking.totalAmount?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 self-start md:self-center">
              <button
                onClick={() => openBill(upcomingBooking._id)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-slate-900 rounded-xl text-xs font-bold shadow-md hover:bg-slate-100 transition-colors"
              >
                <Receipt className="w-4 h-4 text-brand-600" />
                <span>View Tax Bill</span>
              </button>
              <Link
                to="/customer/feedback"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/20 transition-colors"
              >
                <Star className="w-4 h-4 text-amber-400" />
                <span>Rate Your Stay</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-serif font-bold text-slate-900">No active bookings yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Ready for your next luxury getaway? Browse available rooms across all our hotels and reserve instantly.
          </p>
          <Link
            to="/customer/explore"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl"
          >
            Explore Hotels & Rooms <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Two Columns: Recent Invoices & Feedback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Recent Invoices & Receipts
              </h3>
              <Link
                to="/customer/bookings"
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                View History <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {bills.map((bill) => (
                <div key={bill._id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-bold text-slate-900">{bill.invoiceNumber}</span>
                    <span className="text-[11px] text-slate-400 block">{bill.hotelName || 'GrandStay'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-brand-700">₹{bill.totalAmount?.toLocaleString()}</span>
                    <button
                      onClick={() => openBill(bill._id)}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                      title="View Bill"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Share Feedback & Reviews
              </h3>
              <Link
                to="/customer/feedback"
                className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
              >
                Give Review <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your reviews help our management maintain world-class standards and allow us to reward hard-working staff members who made your stay memorable.
            </p>
          </div>

          <Link
            to="/customer/feedback"
            className="mt-6 w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Leave a Review for Hotel & Staff</span>
          </Link>
        </div>
      </div>

      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        bill={selectedBill}
      />
    </div>
  );
}
