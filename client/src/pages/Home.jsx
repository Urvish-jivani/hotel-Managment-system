import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  ShieldAlert,
  Hotel,
  Briefcase,
  UserCheck,
  Star,
  MapPin,
  Calendar,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Wifi,
  Coffee,
  Waves,
  BedDouble,
  CalendarCheck
} from 'lucide-react';

export default function Home() {
  const { user, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [platformStats, setPlatformStats] = useState({
    totalHotels: 0,
    totalRooms: 0,
    totalStaff: 0,
    totalCustomers: 0,
    totalBookings: 0
  });
  const [loading, setLoading] = useState(true);

  // Search filters
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hotelsRes, statsRes] = await Promise.all([
          api.get('/hotels'),
          api.get('/stats/public')
        ]);
        if (hotelsRes.data.success) {
          setHotels(hotelsRes.data.data);
        }
        if (statsRes.data?.data) {
          setPlatformStats(statsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDemoAccess = async (role) => {
    await quickDemoLogin(role);
    if (role === 'superadmin') navigate('/superadmin');
    else if (role === 'admin') navigate('/admin');
    else if (role === 'staff') navigate('/staff');
    else navigate('/customer');
  };

  const filteredHotels = cityFilter
    ? hotels.filter(h => h.city.toLowerCase().includes(cityFilter.toLowerCase()))
    : hotels;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <div className="relative bg-slate-900 text-white overflow-hidden py-20 lg:py-28">
        {/* Background glow and image overlay */}
        <div className="absolute inset-0 opacity-30 mix-blend-overlay">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80"
            alt="Hotel Luxury"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-amber-300 mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Complete 4-Panel Dynamic Hotel Management System</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            Seamless Hospitality with Four Dedicated Panels
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-light">
            One platform powering Super Admins, Hotel Managers, Staff Members, and Valued Guests with real-time dynamic room booking, salary calculation, and instant invoices.
          </p>

          {/* Quick Demo Access Bar */}
          <div className="mt-10 max-w-4xl mx-auto bg-white/10 backdrop-blur-xl border border-white/15 p-4 rounded-2xl shadow-2xl">
            <div className="text-xs uppercase font-extrabold tracking-wider text-amber-300 text-left mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore The 4 Roles (1-Click Test Access):</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
              <button
                onClick={() => handleDemoAccess('superadmin')}
                className="p-3 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-white transition-all group"
              >
                <div className="flex items-center justify-between">
                  <ShieldAlert className="w-5 h-5 text-purple-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 text-xs font-bold">1. Super Admin</div>
                <div className="text-[11px] text-purple-200/80">Manage All Hotels & Revenue</div>
              </button>

              <button
                onClick={() => handleDemoAccess('admin')}
                className="p-3 rounded-xl bg-blue-950/60 hover:bg-blue-900/80 border border-blue-500/40 text-white transition-all group"
              >
                <div className="flex items-center justify-between">
                  <Hotel className="w-5 h-5 text-blue-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 text-xs font-bold">2. Hotel Admin</div>
                <div className="text-[11px] text-blue-200/80">Staff, Rooms & Bookings</div>
              </button>

              <button
                onClick={() => handleDemoAccess('staff')}
                className="p-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-white transition-all group"
              >
                <div className="flex items-center justify-between">
                  <Briefcase className="w-5 h-5 text-emerald-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 text-xs font-bold">3. Staff Panel</div>
                <div className="text-[11px] text-emerald-200/80">Salary Slips & Tasks</div>
              </button>

              <button
                onClick={() => handleDemoAccess('customer')}
                className="p-3 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/40 text-white transition-all group"
              >
                <div className="flex items-center justify-between">
                  <UserCheck className="w-5 h-5 text-amber-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 text-xs font-bold">4. Customer Panel</div>
                <div className="text-[11px] text-amber-200/80">Book Rooms & Get Bills</div>
              </button>
            </div>
          </div>

          {/* Dynamic Live Platform Metrics */}
          <div className="mt-8 max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 rounded-xl text-center">
              <div className="text-2xl font-serif font-bold text-amber-300">
                {platformStats.totalCustomers || 0}
              </div>
              <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mt-0.5">
                Registered Customers
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 rounded-xl text-center">
              <div className="text-2xl font-serif font-bold text-emerald-300">
                {platformStats.totalStaff || 0}
              </div>
              <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mt-0.5">
                Active Staff
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 rounded-xl text-center">
              <div className="text-2xl font-serif font-bold text-blue-300">
                {platformStats.totalHotels || hotels.length || 0}
              </div>
              <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mt-0.5">
                Operating Hotels
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 rounded-xl text-center">
              <div className="text-2xl font-serif font-bold text-purple-300">
                {platformStats.totalRooms || 0}
              </div>
              <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mt-0.5">
                Rooms & Suites
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Hotels Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
              Luxury Destinations
            </div>
            <h2 className="text-3xl font-serif font-bold text-slate-900">
              Featured Hotels & Resorts
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Select any hotel to browse available rooms, check pricing, and book dynamically.
            </p>
          </div>

          <div className="w-full md:w-72">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by city (e.g. Delhi, Goa, Manali)..."
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 bg-white shadow-xs"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-sm text-slate-500 mt-3 font-medium">Fetching hotels from MongoDB...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredHotels.map((hotel) => (
              <div
                key={hotel._id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[11px] font-semibold flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{hotel.starRating} Stars</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-slate-800 text-[11px] font-bold">
                    {hotel.code}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-600" />
                      <span>{hotel.city}, {hotel.country}</span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {hotel.description || hotel.tagline}
                    </p>

                    {/* Amenities pills */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {hotel.amenities?.slice(0, 3).map((amenity, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                          {amenity}
                        </span>
                      ))}
                      {hotel.amenities?.length > 3 && (
                        <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-semibold">
                          +{hotel.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Inventory</span>
                      <span className="text-xs font-bold text-slate-700">{hotel.totalRooms ?? 0} Rooms</span>
                    </div>

                    <Link
                      to={`/customer/explore?hotelId=${hotel._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-semibold shadow-xs transition-colors"
                    >
                      <span>Explore Rooms</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4 Panels Architecture Overview */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              Built Specifically for the 4 Panels Requirement
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Every role has independent dashboards, access controls, database permissions, and real-time updates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-slate-300 text-xs">
            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold mb-3">
                1
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Super Admin Panel</h3>
              <p className="text-slate-400 leading-relaxed">
                Add, update, or delete multiple hotels worldwide. Track monthly revenues, total incomes, occupancy percentages, and manage hotel admins.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold mb-3">
                2
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Hotel Admin Panel</h3>
              <p className="text-slate-400 leading-relaxed">
                Add and manage room inventory, set room prices and availability, disburse staff monthly salaries, track guest bookings, bills, and reviews.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                3
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Staff Panel</h3>
              <p className="text-slate-400 leading-relaxed">
                Staff register and login to view their employment profile, monthly salary slips, bonuses, assigned housekeeping/service tasks, and guest reviews.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold mb-3">
                4
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Customer Panel</h3>
              <p className="text-slate-400 leading-relaxed">
                Register as guest, search available rooms, book instantly with simulated checkout, auto-generate official tax bills, and submit ratings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-brand-600" />
            <span className="font-serif font-bold text-slate-900">GrandStay Pro</span>
            <span>— Full-Stack Hotel Management System</span>
          </div>
          <div>
            Built with React, Node.js, Express, MongoDB & Tailwind CSS.
          </div>
        </div>
      </footer>
    </div>
  );
}
