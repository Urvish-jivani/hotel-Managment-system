import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Star, MessageSquare, Award, ThumbsUp } from 'lucide-react';

export default function StaffFeedbacks() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaffFeedbacks = async () => {
      if (!user?._id) return;
      try {
        const res = await api.get(`/feedback?staffId=${user._id}`);
        if (res.data.success) {
          setFeedbacks(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load feedback:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) {
      fetchStaffFeedbacks();
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Customer Feedback & Reviews for {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ratings and commendations submitted by hotel guests praising your personal hospitality.
          </p>
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-serif font-bold text-slate-900">No Personal Reviews Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You are logged in as a new staff member. Customer feedback and 5-star commendations submitted specifically for your service will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {feedbacks.map((fb) => (
            <div
              key={fb._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                      {fb.customerName?.[0] || 'G'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{fb.customerName || 'Valued Guest'}</h4>
                      <span className="text-[11px] text-slate-400">
                        Stay Category: {fb.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span className="text-xs font-bold text-amber-800">{fb.rating}.0 / 5</span>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-slate-50 rounded-xl text-xs text-slate-600 flex justify-between">
                  <span>Staff Hospitality Rating:</span>
                  <span className="font-bold text-slate-900">{fb.staffRating || 5} Stars ★</span>
                </div>

                <p className="mt-4 text-xs text-slate-700 italic leading-relaxed bg-amber-50/20 p-3 rounded-xl border border-amber-100">
                  "{fb.comment}"
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <ThumbsUp className="w-3.5 h-3.5" /> Commended by Guest
                </span>
                <span>{new Date(fb.createdAt || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
