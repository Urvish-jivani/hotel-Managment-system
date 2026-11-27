import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/StatsCard';
import { 
  Briefcase, 
  Banknote, 
  CheckSquare, 
  Star, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Building, 
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function StaffDashboard() {
  const { user, updateUserProfile } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [dutyStatus, setDutyStatus] = useState(user?.dutyStatus || 'on_duty');
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const fetchStaffData = async () => {
      if (!user?._id) return;
      try {
        const [salRes, fbRes] = await Promise.all([
          api.get(`/salaries?staffId=${user._id}`),
          api.get(`/feedback?staffId=${user._id}`)
        ]);
        if (salRes.data.success) setSalaries(salRes.data.data);
        if (fbRes.data.success) setFeedbacks(fbRes.data.data);
      } catch (err) {
        console.error('Failed to load staff portal data:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) {
      fetchStaffData();
    }
  }, [user]);

  const handleToggleDuty = async (newStatus) => {
    try {
      setDutyStatus(newStatus);
      const res = await api.put('/auth/profile', { dutyStatus: newStatus });
      if (res.data.success) {
        updateUserProfile({ dutyStatus: newStatus });
        setStatusMessage(`Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`);
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const latestSalary = salaries[0];
  const isNewStaff = salaries.length === 0 && feedbacks.length === 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            Staff Member Workspace
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {user?.designation || 'Staff Associate'} • {user?.department || 'Hotel Staff'}
          </p>
        </div>

        {/* Duty Status Selector */}
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-bold text-slate-500 px-2">Duty Status:</span>
          <button
            onClick={() => handleToggleDuty('on_duty')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              dutyStatus === 'on_duty'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ● On Duty
          </button>
          <button
            onClick={() => handleToggleDuty('off_duty')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              dutyStatus === 'off_duty'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Off Duty
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          {statusMessage}
        </div>
      )}

      {/* New Staff Onboarding Notice */}
      {isNewStaff && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-200 shadow-xs flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-serif">
              Welcome to the Team, {user?.name}!
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-xl">
              You are signed in as a staff member. Your attendance duty status is currently logged as <span className="font-semibold text-emerald-700">{dutyStatus === 'on_duty' ? 'On Duty' : 'Off Duty'}</span>. Your monthly salary slips and customer reviews will appear here once issued.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Base Monthly Salary"
          value={`₹${(user?.salary || 0).toLocaleString()}`}
          subtitle="Contracted base salary"
          icon={Banknote}
          color="emerald"
        />
        <StatsCard
          title="Last Disbursed Salary"
          value={latestSalary ? `₹${latestSalary.netSalary?.toLocaleString()}` : 'No payouts yet'}
          subtitle={latestSalary ? `${latestSalary.month} ${latestSalary.year}` : 'Awaiting first monthly payroll'}
          icon={Banknote}
          color="blue"
        />
        <StatsCard
          title="Guest Rating Score"
          value={feedbacks.length > 0 ? `${(feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)} ★` : 'No ratings yet'}
          subtitle={`${feedbacks.length} personal guest reviews`}
          icon={Star}
          color="amber"
        />
        <StatsCard
          title="Current Attendance"
          value={dutyStatus === 'on_duty' ? 'Active' : 'Clocked Out'}
          subtitle="Real-time shift logged"
          icon={Clock}
          color="purple"
        />
      </div>

      {/* Staff Employment Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <h2 className="text-base font-serif font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Official Employment & Hotel Information</span>
          <span className="text-xs font-sans font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            Active Staff Member
          </span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Assigned Hotel
            </span>
            <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Building className="w-4 h-4 text-brand-600" />
              {user?.hotelName || 'Assigned Hotel'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Department
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {user?.department || 'General'}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Official Email
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {user?.email}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Contact Phone
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {user?.phone || 'Not provided'}
            </span>
          </div>
        </div>
      </div>

      {/* Two Columns: Salary Slips Shortcut & Recent Guest Commendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Monthly Salary History
              </h3>
              <Link
                to="/staff/salaries"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                View All Slips <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {salaries.length > 0 ? (
              <div className="space-y-3">
                {salaries.slice(0, 2).map((sal) => (
                  <div key={sal._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{sal.month} {sal.year}</span>
                      <span className="text-[11px] text-slate-500 block">Base: ₹{sal.baseSalary?.toLocaleString()} + Bonus: ₹{sal.bonus?.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-600 text-sm">₹{sal.netSalary?.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 block">Paid via {sal.paymentMethod}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                <Banknote className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">No salary slips issued yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Your monthly salary statements will appear here once disbursed by your hotel administrator.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Guest Feedback & Compliments
              </h3>
              <Link
                to="/staff/feedback"
                className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
              >
                View Feedback <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {feedbacks.length > 0 ? (
              <div className="space-y-3">
                {feedbacks.slice(0, 2).map((fb) => (
                  <div key={fb._id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-900">{fb.customerName || 'Valued Guest'}</span>
                      <span className="font-bold text-amber-600 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400" /> {fb.rating}.0
                      </span>
                    </div>
                    <p className="text-slate-600 italic line-clamp-2">"{fb.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                <Star className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">No personal reviews yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">When hotel guests leave reviews praising your hospitality, they will be showcased here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
