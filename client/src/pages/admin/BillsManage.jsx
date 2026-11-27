import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import InvoiceModal from '../../components/InvoiceModal';
import Modal from '../../components/Modal';
import { 
  Receipt, 
  CheckCircle2, 
  Clock, 
  Printer, 
  Eye, 
  Search, 
  Filter,
  Trash2,
  AlertTriangle,
  Check,
  AlertCircle
} from 'lucide-react';

export default function BillsManage() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [billToDelete, setBillToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);

  const fetchBills = async () => {
    try {
      const hotelId = user?.hotelId || '';
      const res = await api.get(`/bills?hotelId=${hotelId}`);
      if (res.data.success) {
        setBills(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load bills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [user]);

  const openInvoice = (bill) => {
    setSelectedBill(bill);
    setInvoiceModalOpen(true);
  };

  const confirmDeleteBill = async () => {
    if (!billToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/bills/${billToDelete._id}`);
      if (res.data.success) {
        setBills(prev => prev.filter(b => b._id !== billToDelete._id));
        setNotification({
          type: 'success',
          message: `Invoice #${billToDelete.invoiceNumber} deleted successfully.`
        });
        if (selectedBill?._id === billToDelete._id) {
          setInvoiceModalOpen(false);
          setSelectedBill(null);
        }
        setBillToDelete(null);
        setTimeout(() => setNotification(null), 4000);
      }
    } catch (err) {
      console.error('Failed to delete invoice:', err);
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete billing invoice.'
      });
      setTimeout(() => setNotification(null), 4000);
    } finally {
      setDeleting(false);
    }
  };

  const filteredBills = searchQuery
    ? bills.filter(b => 
        b.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : bills;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Billing & Invoices Registry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete history of customer bills, tax computations (GST & service charges), and payment receipts.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by invoice or guest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`p-4 rounded-xl flex items-center gap-3 text-xs border ${
          notification.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      {/* Bills Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 font-serif">Customer Tax Invoices</h2>
            <p className="text-xs text-slate-500">Includes detailed breakdown and actions</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{bills.length} Invoices</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-6">Invoice #</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6 text-right">Room Charges</th>
                <th className="py-3 px-6 text-right">Taxes & GST</th>
                <th className="py-3 px-6 text-right">Total Net Paid</th>
                <th className="py-3 px-6 text-center">Payment Method</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    <Receipt className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700">No Billing Invoices Found</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {searchQuery ? 'No invoices matched your search query.' : 'Invoices generated after customer bookings will appear here.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => (
                  <tr key={bill._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {bill.invoiceNumber}
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{bill.customerName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {bill.paidAt ? new Date(bill.paidAt).toLocaleDateString() : 'Paid'}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-right font-medium text-slate-700">
                      ₹{bill.roomCharges?.toLocaleString()}
                    </td>

                    <td className="py-4 px-6 text-right text-slate-600">
                      ₹{(bill.gst + bill.serviceTax)?.toLocaleString()}
                    </td>

                    <td className="py-4 px-6 text-right font-bold text-brand-700 text-sm">
                      ₹{bill.totalAmount?.toLocaleString()}
                    </td>

                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                        {bill.paymentMethod || 'Credit Card'}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                        <CheckCircle2 className="w-3 h-3" />
                        Paid
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openInvoice(bill)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors inline-flex items-center gap-1 shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View & Print</span>
                        </button>

                        <button
                          onClick={() => setBillToDelete(bill)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition-colors inline-flex items-center gap-1 border border-red-200 shadow-2xs"
                          title="Delete invoice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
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

      {/* Invoice View Modal */}
      <InvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        bill={selectedBill}
        onDelete={(bill) => setBillToDelete(bill)}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!billToDelete}
        onClose={() => !deleting && setBillToDelete(null)}
        title="Delete Billing Invoice"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50 text-red-800 border border-red-200">
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">Permanent Deletion Warning</p>
              <p className="text-red-700 mt-0.5">
                This action will permanently delete this tax invoice and receipt from the hotel database.
              </p>
            </div>
          </div>

          {billToDelete && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Number:</span>
                <span className="font-mono font-bold text-slate-900">{billToDelete.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer:</span>
                <span className="font-bold text-slate-900">{billToDelete.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Net Amount:</span>
                <span className="font-bold text-brand-700 font-mono text-sm">
                  ₹{billToDelete.totalAmount?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="text-slate-700 font-medium">{billToDelete.paymentMethod || 'Credit Card'}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setBillToDelete(null)}
              disabled={deleting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDeleteBill}
              disabled={deleting}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {deleting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Invoice</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
