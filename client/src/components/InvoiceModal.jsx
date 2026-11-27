import React from 'react';
import { Printer, Download, CheckCircle2, Building, Receipt, Phone, Mail, Calendar, User, Trash2 } from 'lucide-react';
import Modal from './Modal';

export default function InvoiceModal({ isOpen, onClose, bill, onDelete }) {
  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = bill.paidAt ? new Date(bill.paidAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }) : new Date().toLocaleDateString();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tax Invoice & Receipt" maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Actions bar (hidden in print) */}
        <div className="flex justify-between items-center no-print pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Payment Status: {bill.paymentStatus?.toUpperCase() || 'PAID'}
            </span>
            <span className="text-xs text-slate-500 font-mono">Invoice #{bill.invoiceNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                onClick={() => {
                  onClose();
                  onDelete(bill);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded-xl transition-colors"
                title="Delete Invoice"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div id="printable-invoice" className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 text-slate-800 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">
                  GS
                </div>
                <h2 className="text-xl font-serif font-bold text-slate-900 tracking-tight">
                  {bill.hotelName || 'GrandStay Luxury Hotel'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                {bill.hotelAddress || '15 Heritage Boulevard, Diplomatic Enclave, New Delhi'}
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                {bill.hotelPhone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {bill.hotelPhone}</span>}
                {bill.hotelEmail && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {bill.hotelEmail}</span>}
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ORIGINAL TAX INVOICE</span>
              <p className="text-lg font-mono font-bold text-slate-900 mt-0.5">{bill.invoiceNumber}</p>
              <p className="text-xs text-slate-500 mt-1">Date: {formattedDate}</p>
              <p className="text-xs text-slate-500">Method: {bill.paymentMethod || 'Credit Card'}</p>
              {bill.transactionId && (
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Txn: {bill.transactionId}</p>
              )}
            </div>
          </div>

          {/* Billed To / Guest Info */}
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Guest Information</h4>
              <p className="text-sm font-bold text-slate-900">{bill.customerName || 'Valued Guest'}</p>
              {bill.customerEmail && <p className="text-xs text-slate-500">{bill.customerEmail}</p>}
              {bill.customerPhone && <p className="text-xs text-slate-500">{bill.customerPhone}</p>}
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Stay Details</h4>
              <p className="text-xs text-slate-700">
                <span className="font-semibold">Room:</span> #{bill.roomNumber || '101'} ({bill.roomType || 'Deluxe Suite'})
              </p>
              {bill.checkInDate && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Check-in: {new Date(bill.checkInDate).toLocaleDateString()}
                </p>
              )}
              {bill.checkOutDate && (
                <p className="text-xs text-slate-500">
                  Check-out: {new Date(bill.checkOutDate).toLocaleDateString()} ({bill.totalNights || 1} Night(s))
                </p>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-4 text-left">Description</th>
                  <th className="py-2.5 px-4 text-center">Duration</th>
                  <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">
                      Room Accommodation - {bill.roomType || 'Deluxe Room'} #{bill.roomNumber || '101'}
                    </p>
                    <p className="text-slate-400 text-[11px]">Includes luxury room amenities and access</p>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-600">
                    {bill.totalNights || 1} Night(s)
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-slate-800">
                    ₹{bill.roomCharges?.toLocaleString() || '0'}
                  </td>
                </tr>

                {bill.gst > 0 && (
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">Goods & Services Tax (GST 12%)</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">-</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">₹{bill.gst?.toLocaleString()}</td>
                  </tr>
                )}

                {bill.serviceTax > 0 && (
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600">Hospitality Service Charge (5%)</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">-</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">₹{bill.serviceTax?.toLocaleString()}</td>
                  </tr>
                )}

                {bill.discount > 0 && (
                  <tr>
                    <td className="py-2.5 px-4 text-emerald-600 font-medium">Seasonal Promotional Discount</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">-</td>
                    <td className="py-2.5 px-4 text-right text-emerald-600 font-semibold">- ₹{bill.discount?.toLocaleString()}</td>
                  </tr>
                )}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 border-slate-300">
                <tr>
                  <td colSpan="2" className="py-3 px-4 text-right font-bold text-slate-800 text-sm">
                    Total Amount Paid:
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-brand-700 text-base">
                    ₹{bill.totalAmount?.toLocaleString() || '0'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Footer Notes */}
          <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-400">
            <div>
              <p>This is a computer-generated tax invoice and requires no physical signature.</p>
              <p>Thank you for choosing {bill.hotelName || 'GrandStay Hotels'}. We hope you enjoy your stay!</p>
            </div>
            <div className="text-right">
              <span className="font-semibold text-emerald-600 uppercase tracking-wider">PAID IN FULL</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
