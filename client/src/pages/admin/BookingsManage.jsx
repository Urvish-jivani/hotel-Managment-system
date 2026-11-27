import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import InvoiceModal from '../../components/InvoiceModal';
import { 
  CalendarCheck, 
  Receipt, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Trash2, 
  Check, 
  AlertCircle, 
  FileText,
  User,
  Phone,
  Mail
} from 'lucide-react';

export default function BookingsManage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchBookingsAndBills = async () => {
    try {
      const hotelId = user?.hotelId || '';
      const [bkRes, billRes] = await Promise.all([
        api.get(`/bookings?hotelId=${hotelId}`),
        api.get(`/bills?hotelId=${hotelId}`)
      ]);
      if (bkRes.data.success) {
        setBookings(bkRes.data.data);
        try {
          localStorage.setItem('hotel_mock_bookings', JSON.stringify(bkRes.data.data));
        } catch (e) {}
      }
      if (billRes.data.success) setBills(billRes.data.data);
    } catch (err) {
      console.error('Failed to load bookings:', err);
      try {
        const cached = JSON.parse(localStorage.getItem('hotel_mock_bookings') || '[]');
        if (cached.length > 0) setBookings(cached);
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingsAndBills();
  }, [user]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.put(`/bookings/${id}`, { status });
      if (res.data.success) {
        setMessage({ text: `Booking status updated to ${status.replace('_', ' ').toUpperCase()}`, type: 'success' });
        fetchBookingsAndBills();
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: 'Failed to update booking status', type: 'error' });
    }
  };

  const handleDelete = async (id, bookingNum) => {
    if (window.confirm(`Delete booking record #${bookingNum}?`)) {
      try {
        const res = await api.delete(`/bookings/${id}`);
        if (res.data.success) {
          setBookings(prev => prev.filter(b => b._id !== id));
          setMessage({ text: `Booking #${bookingNum} removed!`, type: 'success' });
          fetchBookingsAndBills();
          setTimeout(() => setMessage({ text: '', type: '' }), 4000);
        }
      } catch (err) {
        setMessage({ text: 'Failed to delete booking', type: 'error' });
      }
    }
  };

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
      // Fallback generate preview bill
      const booking = bookings.find(b => b._id === bookingId || String(b._id) === String(bookingId));
      if (booking) {
        const stableInvNum = booking.invoiceNumber || `INV-${new Date(booking.createdAt || Date.now()).getFullYear()}-${String(booking.bookingNumber || booking._id).replace(/\D/g, '').slice(-4) || '1001'}`;
        setSelectedBill({
          invoiceNumber: stableInvNum,
          bookingId: booking._id,
          hotelName: booking.hotelName || 'Royal dine',
          hotelAddress: booking.hotelCity ? `${booking.hotelCity}, India` : 'Dumas, Surat, Gujarat, India',
          customerName: booking.guestName,
          customerEmail: booking.guestEmail,
          customerPhone: booking.guestPhone,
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
            Customer Registrations & Bookings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage incoming room reservations, check guests in/out, view payment records, and generate official tax invoices.
          </p>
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

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 font-serif">Customer Bookings & Stay Details</h2>
            <p className="text-xs text-slate-500">Real-time dynamic updates</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{bookings.length} Total Bookings</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-6">Booking #</th>
                <th className="py-3 px-6">Guest Info</th>
                <th className="py-3 px-6">Room Assigned</th>
                <th className="py-3 px-6">Check-In / Out Dates</th>
                <th className="py-3 px-6 text-right">Total Amount</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {bookings.map((b) => {
                const statusStyles = {
                  confirmed: 'bg-blue-100 text-blue-800',
                  checked_in: 'bg-emerald-100 text-emerald-800',
                  checked_out: 'bg-slate-100 text-slate-800',
                  cancelled: 'bg-rose-100 text-rose-800'
                }[b.status] || 'bg-slate-100 text-slate-700';

                return (
                  <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {b.bookingNumber}
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{b.guestName || b.customerName}</div>
                      <div className="text-[11px] text-slate-400">{b.guestEmail || b.customerEmail}</div>
                      <div className="text-[11px] text-slate-400">{b.guestPhone || b.customerPhone}</div>
                    </td>

                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-800">Room #{b.roomNumber || '101'}</span>
                      <span className="text-[11px] text-slate-400 block">{b.roomType || 'Deluxe'}</span>
                    </td>

                    <td className="py-4 px-6">
                      <div><span className="font-semibold text-slate-800">In:</span> {new Date(b.checkInDate).toLocaleDateString()}</div>
                      <div className="text-slate-500"><span className="font-semibold text-slate-700">Out:</span> {new Date(b.checkOutDate).toLocaleDateString()} ({b.totalNights || 1} nights)</div>
                    </td>

                    <td className="py-4 px-6 text-right font-bold text-slate-900 text-sm">
                      ₹{b.totalAmount?.toLocaleString()}
                      <span className="text-[10px] text-emerald-600 block font-normal">Paid via Card/UPI</span>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusStyles}`}>
                        {b.status?.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {/* View Tax Bill button */}
                        <button
                          onClick={() => handleOpenBill(b._id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition-colors flex items-center gap-1"
                          title="Generate & View Bill"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>View Bill</span>
                        </button>

                        {/* Status dropdown quick update */}
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b._id, e.target.value)}
                          className="text-[11px] py-1 px-2 rounded-lg border border-slate-200 bg-white"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="checked_in">Checked In</option>
                          <option value="checked_out">Checked Out</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <button
                          onClick={() => handleDelete(b._id, b.bookingNumber)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
                          title="Delete Booking Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tax Invoice Modal */}
      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        bill={selectedBill}
      />
    </div>
  );
}
