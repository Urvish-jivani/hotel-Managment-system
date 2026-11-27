import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Modal from '../../components/Modal';
import { 
  Users, 
  UserPlus, 
  Banknote, 
  Pencil, 
  Trash2, 
  Check, 
  AlertCircle, 
  Mail, 
  Phone, 
  Briefcase, 
  Clock,
  Lock,
  Calendar
} from 'lucide-react';

export default function StaffManage() {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Modals
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [salaryModalOpen, setSalaryModalOpen] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [selectedStaffForSalary, setSelectedStaffForSalary] = useState(null);

  // Staff Form state
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: 'Front Desk',
    designation: 'Front Desk Associate',
    salary: 35000,
    dutyStatus: 'on_duty'
  });

  // Salary Form state
  const [salaryForm, setSalaryForm] = useState({
    month: 'November',
    year: 2026,
    baseSalary: 35000,
    bonus: 2000,
    deductions: 500,
    paymentMethod: 'Bank Transfer',
    remarks: 'Monthly salary credited on time'
  });

  const fetchStaff = async () => {
    try {
      const [staffRes, salRes] = await Promise.all([
        api.get('/staff'),
        api.get('/salaries')
      ]);
      if (staffRes.data.success) {
        setStaffList(staffRes.data.data);
      }
      if (salRes.data.success) {
        setSalaries(salRes.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load staff list or salaries:', err);
    } finally {
      setLoading(false);
    }
  };

  // 15-day salary payment eligibility check
  const getStaffSalaryEligibility = (staffId) => {
    const staffSalaries = salaries.filter(s => {
      const sId = typeof s.staffId === 'object' && s.staffId !== null ? s.staffId._id : s.staffId;
      return (sId === staffId || String(sId) === String(staffId)) && (s.status === 'paid' || !s.status);
    });

    if (staffSalaries.length === 0) {
      return { canPay: true, daysRemaining: 0, lastPaidDate: null };
    }

    staffSalaries.sort((a, b) => new Date(b.paymentDate || b.createdAt).getTime() - new Date(a.paymentDate || a.createdAt).getTime());
    const latest = staffSalaries[0];
    const lastPaidDate = new Date(latest.paymentDate || latest.createdAt);
    const diffMs = Date.now() - lastPaidDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays < 15) {
      const daysRemaining = Math.max(1, Math.ceil(15 - diffDays));
      return { canPay: false, daysRemaining, lastPaidDate, latestSalary: latest };
    }

    return { canPay: true, daysRemaining: 0, lastPaidDate, latestSalary: latest };
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const openAddStaffModal = () => {
    setEditStaff(null);
    setStaffForm({
      name: '',
      email: '',
      password: 'admin123',
      phone: '',
      department: 'Front Desk',
      designation: 'Front Desk Associate',
      salary: 35000,
      dutyStatus: 'on_duty'
    });
    setStaffModalOpen(true);
  };

  const openEditStaffModal = (staff) => {
    setEditStaff(staff);
    setStaffForm({
      name: staff.name,
      email: staff.email,
      phone: staff.phone || '',
      department: staff.department || 'Front Desk',
      designation: staff.designation || 'Staff Associate',
      salary: staff.salary ?? 0,
      dutyStatus: staff.dutyStatus || 'on_duty'
    });
    setStaffModalOpen(true);
  };

  const openSalaryModal = (staff) => {
    setSelectedStaffForSalary(staff);
    setSalaryForm({
      month: 'November',
      year: 2026,
      baseSalary: staff.salary ?? 0,
      bonus: 2000,
      deductions: 500,
      paymentMethod: 'Bank Transfer',
      remarks: 'Monthly salary credited on time'
    });
    setSalaryModalOpen(true);
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editStaff) {
        const res = await api.put(`/staff/${editStaff._id}`, staffForm);
        if (res.data.success) {
          setMessage({ text: 'Staff details updated!', type: 'success' });
        }
      } else {
        const res = await api.post('/staff', {
          ...staffForm,
          hotelId: user?.hotelId
        });
        if (res.data.success) {
          setMessage({ text: 'New staff member registered successfully!', type: 'success' });
        }
      }
      setStaffModalOpen(false);
      fetchStaff();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Operation failed', type: 'error' });
    }
  };

  const handleSalarySubmit = async (e) => {
    e.preventDefault();
    if (!selectedStaffForSalary) return;

    const eligibility = getStaffSalaryEligibility(selectedStaffForSalary._id);
    if (!eligibility.canPay) {
      setMessage({
        text: `Salary restriction: Cannot disburse salary again within 15 days. Locked for ${eligibility.daysRemaining} more days.`,
        type: 'error'
      });
      return;
    }

    try {
      const res = await api.post('/salaries', {
        ...salaryForm,
        staffId: selectedStaffForSalary._id,
        hotelId: user?.hotelId
      });
      if (res.data.success) {
        setMessage({ text: `Monthly salary recorded for ${selectedStaffForSalary.name}!`, type: 'success' });
        setSalaryModalOpen(false);
        fetchStaff();
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to record salary', type: 'error' });
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove staff member "${name}"?`)) {
      try {
        const res = await api.delete(`/staff/${id}`);
        if (res.data.success) {
          setStaffList(prev => prev.filter(s => s._id !== id));
          setMessage({ text: `Staff "${name}" removed successfully`, type: 'success' });
          fetchStaff();
          setTimeout(() => setMessage({ text: '', type: '' }), 4000);
        }
      } catch (err) {
        setMessage({ text: 'Failed to delete staff', type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Staff & Monthly Salary Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Register new staff, manage monthly salary compensation, assign departments, and track attendance.
          </p>
        </div>

        <button
          onClick={openAddStaffModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Staff</span>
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

      {/* Staff Roster Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 font-serif">Registered Staff Members</h2>
            <p className="text-xs text-slate-500">Live roster connected to MongoDB</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{staffList.length} Active Staff</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-6">Staff Member</th>
                <th className="py-3 px-6">Department & Role</th>
                <th className="py-3 px-6">Contact</th>
                <th className="py-3 px-6 text-right">Monthly Base Salary</th>
                <th className="py-3 px-6 text-center">Duty Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {staffList.map((staff) => {
                const eligibility = getStaffSalaryEligibility(staff._id);
                return (
                <tr key={staff._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <img
                        src={staff.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(staff.name)}&background=10b981&color=fff`}
                        alt={staff.name}
                        className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{staff.name}</div>
                        <div className="text-[11px] text-slate-400">{staff.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <div className="font-semibold text-slate-800">{staff.department || 'Front Desk'}</div>
                    <div className="text-[11px] text-slate-400">{staff.designation || 'Associate'}</div>
                  </td>

                  <td className="py-4 px-6">
                    <span className="text-slate-600 font-medium">{staff.phone || '+91 98000 00000'}</span>
                  </td>

                  <td className="py-4 px-6 text-right font-bold text-slate-900 text-sm">
                    ₹{(staff.salary ?? 0).toLocaleString()}
                    <span className="text-[10px] text-slate-400 block font-normal">/ month</span>
                  </td>

                  <td className="py-4 px-6 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      staff.dutyStatus === 'on_duty' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : (staff.dutyStatus === 'on_leave' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-800')
                    }`}>
                      {staff.dutyStatus === 'on_duty' ? 'On Duty' : (staff.dutyStatus === 'on_leave' ? 'On Leave' : 'Off Duty')}
                    </span>
                  </td>

                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {eligibility.canPay ? (
                        <button
                          onClick={() => openSalaryModal(staff)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors flex items-center gap-1 shadow-xs"
                          title="Record Monthly Salary"
                        >
                          <Banknote className="w-3.5 h-3.5" />
                          <span>Pay Salary</span>
                        </button>
                      ) : (
                        <div className="flex flex-col items-end gap-0.5">
                          <button
                            disabled
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed flex items-center gap-1 opacity-80"
                            title={`Salary already paid on ${eligibility.lastPaidDate?.toLocaleDateString()}. 15-day cooldown active (${eligibility.daysRemaining} days remaining).`}
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Paid (15d Lock)</span>
                          </button>
                          <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/80">
                            Next in {eligibility.daysRemaining}d
                          </span>
                        </div>
                      )}

                      <button
                        onClick={() => openEditStaffModal(staff)}
                        className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
                        title="Edit Staff Details"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(staff._id, staff.name)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
                        title="Delete Staff"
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

      {/* Register / Edit Staff Modal */}
      <Modal
        isOpen={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        title={editStaff ? `Update Staff: ${editStaff.name}` : 'Register New Staff Member'}
      >
        <form onSubmit={handleStaffSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                placeholder="e.g. Sunita Verma"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={staffForm.phone}
                onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                disabled={!!editStaff}
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                placeholder="staff@hotel.com"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Password {!editStaff && '*'}
              </label>
              <input
                type="password"
                required={!editStaff}
                value={staffForm.password}
                onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                placeholder={editStaff ? 'Leave blank to keep unchanged' : 'Default: admin123'}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Department
              </label>
              <select
                value={staffForm.department}
                onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Front Desk">Front Desk & Concierge</option>
                <option value="Housekeeping">Housekeeping & Cleanliness</option>
                <option value="Culinary & F&B">Culinary, Kitchen & Dining</option>
                <option value="Room Service">Room Service</option>
                <option value="Maintenance">Engineering & Maintenance</option>
                <option value="Security">Security & Safety</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Designation
              </label>
              <input
                type="text"
                value={staffForm.designation}
                onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })}
                placeholder="e.g. Senior Associate"
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Monthly Base Salary (₹)
              </label>
              <input
                type="number"
                value={staffForm.salary}
                onChange={(e) => setStaffForm({ ...staffForm, salary: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Duty Status
              </label>
              <select
                value={staffForm.dutyStatus}
                onChange={(e) => setStaffForm({ ...staffForm, dutyStatus: e.target.value })}
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white"
              >
                <option value="on_duty">On Duty (Active)</option>
                <option value="off_duty">Off Duty</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setStaffModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs"
            >
              {editStaff ? 'Save Changes' : 'Register Staff'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Disburse Monthly Salary Modal */}
      <Modal
        isOpen={salaryModalOpen}
        onClose={() => setSalaryModalOpen(false)}
        title={selectedStaffForSalary ? `Record Monthly Salary: ${selectedStaffForSalary.name}` : 'Record Monthly Salary'}
      >
        {(() => {
          const modalEligibility = selectedStaffForSalary ? getStaffSalaryEligibility(selectedStaffForSalary._id) : { canPay: true };
          return (
            <form onSubmit={handleSalarySubmit} className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-900">
                <p className="font-bold">{selectedStaffForSalary?.name} ({selectedStaffForSalary?.designation})</p>
                <p className="text-[11px] text-emerald-700">Department: {selectedStaffForSalary?.department}</p>
              </div>

              {!modalEligibility.canPay && (
                <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">15-Day Payout Rule Active (Locked)</p>
                    <p className="mt-0.5 text-amber-800 leading-relaxed">
                      Salary for <strong>{selectedStaffForSalary?.name}</strong> was already disbursed on <strong>{modalEligibility.lastPaidDate?.toLocaleDateString()}</strong>.
                      To prevent double payment, an admin cannot pay salary twice within 15 days.
                      Next payout unlocks in <strong>{modalEligibility.daysRemaining} day{modalEligibility.daysRemaining > 1 ? 's' : ''}</strong>.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Disbursement Month *
                  </label>
                  <select
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.month}
                    onChange={(e) => setSalaryForm({ ...salaryForm, month: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:opacity-70"
                  >
                    {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.year}
                    onChange={(e) => setSalaryForm({ ...salaryForm, year: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Base Salary (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.baseSalary}
                    onChange={(e) => setSalaryForm({ ...salaryForm, baseSalary: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:opacity-70"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Bonus / Inc (₹)
                  </label>
                  <input
                    type="number"
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.bonus}
                    onChange={(e) => setSalaryForm({ ...salaryForm, bonus: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:opacity-70"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Deductions (₹)
                  </label>
                  <input
                    type="number"
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.deductions}
                    onChange={(e) => setSalaryForm({ ...salaryForm, deductions: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:opacity-70"
                  />
                </div>
              </div>

              {/* Auto calculated net pay */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-600">Net Calculated Payout:</span>
                <span className="text-base font-bold text-emerald-600">
                  ₹{(Number(salaryForm.baseSalary) + Number(salaryForm.bonus) - Number(salaryForm.deductions)).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Disbursement Method
                  </label>
                  <select
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.paymentMethod}
                    onChange={(e) => setSalaryForm({ ...salaryForm, paymentMethod: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:opacity-70"
                  >
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="Direct Deposit">Direct Deposit</option>
                    <option value="Cheque">Corporate Cheque</option>
                    <option value="Cash">Cash Voucher</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Payment Remarks
                  </label>
                  <input
                    type="text"
                    disabled={!modalEligibility.canPay}
                    value={salaryForm.remarks}
                    onChange={(e) => setSalaryForm({ ...salaryForm, remarks: e.target.value })}
                    placeholder="e.g. Monthly salary disbursed"
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSalaryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!modalEligibility.canPay}
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  {!modalEligibility.canPay ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked (15-Day Rule)</span>
                    </>
                  ) : (
                    <span>Disburse & Issue Slip</span>
                  )}
                </button>
              </div>
            </form>
          );
        })()}
      </Modal>
    </div>
  );
}
