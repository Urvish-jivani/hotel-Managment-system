import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Star, 
  MessageSquare, 
  Send, 
  Check, 
  User, 
  Calendar,
  Trash2
} from 'lucide-react';

export default function FeedbacksList() {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyInputs, setReplyInputs] = useState({});
  const [message, setMessage] = useState('');

  const fetchFeedbacks = async () => {
    try {
      const hotelId = user?.hotelId || '';
      const res = await api.get(`/feedback?hotelId=${hotelId}`);
      if (res.data.success) {
        setFeedbacks(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load feedback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [user]);

  const handleReplySubmit = async (feedbackId) => {
    const replyText = replyInputs[feedbackId];
    if (!replyText) return;

    try {
      const res = await api.put(`/feedback/${feedbackId}/reply`, { reply: replyText });
      if (res.data.success) {
        setMessage('Official reply posted!');
        setReplyInputs({ ...replyInputs, [feedbackId]: '' });
        fetchFeedbacks();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Failed to post reply:', err);
    }
  };

  const handleDeleteFeedback = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this guest review?')) return;
    try {
      const res = await api.delete(`/feedback/${id}`);
      if (res.data.success) {
        setFeedbacks(prev => prev.filter(f => f._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete review:', err);
      alert(err.response?.data?.message || 'Failed to delete review');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Customer Reviews & Staff Feedback
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Guest reviews evaluating hotel amenities, dining, cleanliness, and individual staff hospitality.
          </p>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Feedbacks Grid or Clean Empty State */}
      {feedbacks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-serif font-bold text-slate-800">
            No Guest Reviews Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            As guests complete bookings and submit ratings regarding rooms, dining, or staff hospitality, their genuine feedback will appear here in real time.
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
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                      {fb.customerName?.[0] || 'G'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{fb.customerName}</h4>
                      <span className="text-[11px] text-slate-400">
                        Category: <span className="font-medium text-slate-600">{fb.category}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span className="text-xs font-bold text-amber-800">{fb.rating}.0 / 5</span>
                    </div>
                    <button
                      onClick={() => handleDeleteFeedback(fb._id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub ratings */}
                <div className="grid grid-cols-2 gap-2 mt-3 p-2.5 bg-slate-50 rounded-xl text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400">Cleanliness:</span>{' '}
                    <span className="font-bold text-slate-800">{fb.cleanlinessRating ?? fb.rating ?? 5} ★</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Staff Service:</span>{' '}
                    <span className="font-bold text-slate-800">{fb.staffRating ?? fb.rating ?? 5} ★</span>
                  </div>
                </div>

                {/* Review Text */}
                <p className="mt-4 text-xs text-slate-700 leading-relaxed italic bg-amber-50/30 p-3 rounded-xl border border-amber-100/50">
                  "{fb.comment}"
                </p>

                {/* Staff recognition pill */}
                {fb.staffName && (
                  <div className="mt-3 text-[11px] text-slate-500">
                    Complimented Staff Member:{' '}
                    <span className="font-bold text-emerald-700">{fb.staffName}</span>
                  </div>
                )}

                {/* Official Response if any */}
                {fb.reply && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 mb-0.5">
                      Official Hotel Management Reply:
                    </div>
                    <p className="text-slate-700">{fb.reply}</p>
                  </div>
                )}
              </div>

              {/* Admin Reply Box */}
              {!fb.reply && (
                <div className="mt-5 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Write an official response..."
                      value={replyInputs[fb._id] || ''}
                      onChange={(e) => setReplyInputs({ ...replyInputs, [fb._id]: e.target.value })}
                      className="flex-1 text-xs py-1.5 px-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      onClick={() => handleReplySubmit(fb._id)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                      title="Send Reply"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
