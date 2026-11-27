import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Building2, 
  UserCheck, 
  Briefcase, 
  Hotel,
  Lock, 
  Mail, 
  User, 
  Phone, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Building,
  Star,
  DollarSign
} from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Registration Type Tab: 'customer', 'staff', or 'admin'
  const [roleType, setRoleType] = useState('customer');

  // Common Admin / User fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Staff specific fields
  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [department, setDepartment] = useState('Front Desk');
  const [designation, setDesignation] = useState('Front Desk Officer');
  const [salary, setSalary] = useState(35000);

  // New Hotel fields (for Admin Registration)
  const [hotelName, setHotelName] = useState('');
  const [hotelCode, setHotelCode] = useState('');
  const [hotelCity, setHotelCity] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelStarRating, setHotelStarRating] = useState(5);
  const [hotelEmail, setHotelEmail] = useState('');
  const [hotelPhone, setHotelPhone] = useState('');
  const [hotelMonthlyRevenue, setHotelMonthlyRevenue] = useState(1200000);
  const [hotelDescription, setHotelDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch existing hotels for staff selection
    const fetchHotels = async () => {
      try {
        const res = await api.get('/hotels');
        if (res.data.success && res.data.data.length > 0) {
          setHotels(res.data.data);
          setSelectedHotelId(res.data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load hotels:', err);
      }
    };
    fetchHotels();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      name,
      email,
      password,
      phone,
      address,
      role: roleType,
      ...(roleType === 'staff' && {
        hotelId: selectedHotelId,
        department,
        designation,
        salary: Number(salary)
      }),
      ...(roleType === 'admin' && {
        hotelName,
        hotelCode: hotelCode || (hotelName ? hotelName.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900) : 'HTL-999'),
        hotelCity,
        hotelAddress: hotelAddress || address,
        hotelStarRating: Number(hotelStarRating),
        hotelEmail: hotelEmail || email,
        hotelPhone: hotelPhone || phone,
        hotelMonthlyRevenue: Number(hotelMonthlyRevenue),
        hotelDescription
      })
    };

    const res = await register(payload);
    setLoading(false);

    if (res.success) {
      if (roleType === 'admin') {
        navigate('/admin');
      } else if (roleType === 'staff') {
        navigate('/staff');
      } else {
        navigate('/customer');
      }
    } else {
      setError(res.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link to="/" className="inline-flex items-center space-x-2.5 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-700 via-brand-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
            <Building2 className="w-6 h-6" />
          </div>
        </Link>
        <h2 className="mt-4 text-3xl font-serif font-bold text-slate-900 tracking-tight">
          Create Your Account
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select your registration type below to enter your dedicated panel
        </p>

        {/* 3 Big Toggle Buttons for Customer, Staff, and Admin (New Hotel) */}
        <div className="mt-6 flex p-1.5 rounded-2xl bg-slate-200/80 border border-slate-300/80 shadow-inner max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => setRoleType('customer')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              roleType === 'customer'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4 text-amber-600" />
            <span>1. Customer</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleType('staff')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              roleType === 'staff'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4 text-emerald-600" />
            <span>2. Staff Member</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleType('admin')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              roleType === 'admin'
                ? 'bg-white text-slate-900 shadow-md ring-2 ring-blue-500/20'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Hotel className="w-4 h-4 text-blue-600" />
            <span>3. Hotel Admin (New Hotel)</span>
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 sm:rounded-2xl sm:px-10 border border-slate-200/80">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-5 pb-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Registration Mode:
            </span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              roleType === 'admin'
                ? 'bg-blue-100 text-blue-800'
                : (roleType === 'staff' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')
            }`}>
              {roleType === 'admin' 
                ? 'Hotel Admin + New Hotel Setup' 
                : (roleType === 'staff' ? 'Staff Desk Portal' : 'Customer / Guest Portal')}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Admin / User Details */}
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <User className="w-4 h-4 text-slate-500" />
              <span>{roleType === 'admin' ? 'Hotel Administrator Account' : 'Personal Details'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  {roleType === 'admin' ? 'Admin Full Name *' : 'Full Name *'}
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alexander Vance"
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Phone Number
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Email Address *
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Password *
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 chars"
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            {/* NEW HOTEL REGISTRATION SECTION (When roleType === 'admin') */}
            {roleType === 'admin' && (
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-4">
                <div className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-blue-200/60">
                  <Hotel className="w-4 h-4 text-blue-600" />
                  <span>New Hotel Information & Setup</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Hotel Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      placeholder="e.g. Royal Mirage Luxury Suites"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Hotel Short Code
                    </label>
                    <input
                      type="text"
                      value={hotelCode}
                      onChange={(e) => setHotelCode(e.target.value)}
                      placeholder="e.g. RML-MUM"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white focus:ring-2 focus:ring-blue-500 uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={hotelCity}
                      onChange={(e) => setHotelCity(e.target.value)}
                      placeholder="e.g. Mumbai, Goa, Jaipur"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Star Rating
                    </label>
                    <select
                      value={hotelStarRating}
                      onChange={(e) => setHotelStarRating(Number(e.target.value))}
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white"
                    >
                      <option value={3}>3 Star Standard</option>
                      <option value={4}>4 Star Luxury</option>
                      <option value={5}>5 Star Ultra-Luxury</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Hotel Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={hotelAddress}
                    onChange={(e) => setHotelAddress(e.target.value)}
                    placeholder="e.g. Marine Drive, South Mumbai"
                    className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Hotel Contact Email
                    </label>
                    <input
                      type="email"
                      value={hotelEmail}
                      onChange={(e) => setHotelEmail(e.target.value)}
                      placeholder="concierge@hotel.com"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                      Expected Monthly Income (₹)
                    </label>
                    <input
                      type="number"
                      value={hotelMonthlyRevenue}
                      onChange={(e) => setHotelMonthlyRevenue(e.target.value)}
                      placeholder="1200000"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Hotel Description
                  </label>
                  <textarea
                    rows={2}
                    value={hotelDescription}
                    onChange={(e) => setHotelDescription(e.target.value)}
                    placeholder="Describe amenities, location, dining, and luxury guest experience..."
                    className="block w-full py-2 px-3 text-xs rounded-xl border border-blue-300 bg-white"
                  />
                </div>
              </div>
            )}

            {/* Staff-specific fields */}
            {roleType === 'staff' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Hotel & Employment Details</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Select Hotel to Join
                  </label>
                  <select
                    value={selectedHotelId}
                    onChange={(e) => setSelectedHotelId(e.target.value)}
                    className="block w-full py-2 px-3 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-brand-500"
                  >
                    {hotels.map(h => (
                      <option key={h._id} value={h._id}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                      Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="Front Desk">Front Desk</option>
                      <option value="Housekeeping">Housekeeping</option>
                      <option value="Culinary & F&B">Culinary & Dining</option>
                      <option value="Room Service">Room Service</option>
                      <option value="Concierge & Valet">Concierge & Valet</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="e.g. Lead Attendant"
                      className="block w-full py-2 px-3 text-xs rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Expected Monthly Base Salary (₹)
                  </label>
                  <input
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="block w-full py-2 px-3 text-xs rounded-xl border border-slate-300 bg-white"
                  />
                </div>
              </div>
            )}

            {roleType !== 'admin' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  City / Address
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Connaught Place, New Delhi"
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white transition-all disabled:opacity-50 ${
                roleType === 'admin'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : (roleType === 'staff' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-amber-600 hover:bg-amber-700')
              }`}
            >
              {loading 
                ? 'Registering...' 
                : (roleType === 'admin' 
                    ? 'Register New Hotel & Open Admin Panel' 
                    : `Register & Enter ${roleType === 'staff' ? 'Staff' : 'Customer'} Panel`)}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign In to Your Panel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
