import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatsCard from '../../components/StatsCard';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Building, 
  Award, 
  PieChart 
} from 'lucide-react';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, hotelsRes] = await Promise.all([
          api.get('/stats/superadmin'),
          api.get('/hotels')
        ]);
        if (statsRes.data.success) setStats(statsRes.data.data);
        if (hotelsRes.data.success) setHotels(hotelsRes.data.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalMonthlyIncome = stats?.totalMonthlyIncome ?? hotels.reduce((sum, h) => sum + (h.monthlyRevenue ?? 0), 0);
  const topHotel = hotels.length > 0 
    ? [...hotels].sort((a, b) => (b.monthlyRevenue ?? 0) - (a.monthlyRevenue ?? 0))[0] 
    : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-bold text-slate-900">
          Financial & Revenue Analytics
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Comprehensive multi-hotel monthly earnings, revenue distribution, and performance metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatsCard
          title="Total Monthly Inflow"
          value={`₹${totalMonthlyIncome.toLocaleString()}`}
          subtitle="Sum of monthly revenues"
          icon={TrendingUp}
          color="green"
        />
        <StatsCard
          title="Average Monthly Inflow / Hotel"
          value={`₹${hotels.length > 0 ? Math.round(totalMonthlyIncome / hotels.length).toLocaleString() : '0'}`}
          subtitle="Across operational properties"
          icon={DollarSign}
          color="amber"
        />
        <StatsCard
          title="Highest Performing Property"
          value={topHotel ? topHotel.name : 'No hotels active'}
          subtitle={topHotel ? `₹${(topHotel.monthlyRevenue ?? 0).toLocaleString()} / month` : 'Awaiting revenue'}
          icon={Award}
          color="purple"
        />
      </div>

      {/* Visual Revenue Bars */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <h2 className="text-base font-serif font-bold text-slate-900 mb-1">
          Monthly Revenue Contribution by Hotel
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Relative income comparison across all managed properties in real time.
        </p>

        {hotels.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No hotel properties registered yet.
          </div>
        ) : (
          <div className="space-y-5">
            {hotels.map((hotel) => {
              const revenue = hotel.monthlyRevenue ?? 0;
              const percentage = totalMonthlyIncome > 0 ? Math.min(100, Math.round((revenue / totalMonthlyIncome) * 100)) : 0;

              return (
                <div key={hotel._id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-2">
                      <Building className="w-3.5 h-3.5 text-brand-600" />
                      {hotel.name} ({hotel.city})
                    </span>
                    <span className="font-bold text-slate-900">
                      ₹{revenue.toLocaleString()} <span className="text-slate-400 font-normal">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-brand-600 to-amber-400 h-3 rounded-full transition-all duration-700"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
