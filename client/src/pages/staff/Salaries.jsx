import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Banknote, 
  CheckCircle2, 
  Download, 
  Printer, 
  Calendar, 
  Building, 
  FileText 
} from 'lucide-react';

export default function StaffSalaries() {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSalaries = async () => {
      if (!user?._id) return;
      try {
        const res = await api.get(`/salaries?staffId=${user._id}`);
        if (res.data.success) {
          setSalaries(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load salary slips:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) {
      fetchSalaries();
    }
  }, [user]);

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Monthly Salary Details & Payslips
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View month-by-month salary payments, incentives, bonuses, deductions, and download payslips.
          </p>
        </div>
      </div>

      {salaries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Banknote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-serif font-bold text-slate-900">No Salary Slips Disbursed Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your hotel administrator has not recorded any monthly salary payouts for your account yet. When monthly payroll is processed, your itemized statements will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {salaries.map((sal) => (
            <div
              key={sal._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      Salary Slip
                    </span>
                    <h3 className="text-lg font-serif font-bold text-slate-900 mt-2">
                      {sal.month} {sal.year} Payout
                    </h3>
                    <p className="text-xs text-slate-500">Disbursed on {new Date(sal.paymentDate).toLocaleDateString()}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xl font-bold text-emerald-600">
                      ₹{sal.netSalary?.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 block">Net Take-Home Pay</span>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500">Base Monthly Compensation</span>
                    <span className="font-semibold text-slate-800">₹{sal.baseSalary?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-emerald-600 font-medium">+ Performance & Festival Bonus</span>
                    <span className="font-semibold text-emerald-600">+ ₹{sal.bonus?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-rose-600 font-medium">- Statutory Deductions / TDS</span>
                    <span className="font-semibold text-rose-600">- ₹{sal.deductions?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between py-2 bg-slate-50 px-3 rounded-xl font-bold text-slate-900">
                    <span>Net Credited to Account:</span>
                    <span className="text-emerald-700 font-bold text-sm">₹{sal.netSalary?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500">
                  <p><span className="font-semibold text-slate-700">Remarks:</span> {sal.remarks || 'Regular monthly salary disbursement'}</p>
                  <p><span className="font-semibold text-slate-700">Payment Mode:</span> {sal.paymentMethod || 'Bank Transfer (Direct Deposit)'}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Disbursed & Settled
                </span>

                <button
                  onClick={handlePrintSlip}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Salary Slip</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
