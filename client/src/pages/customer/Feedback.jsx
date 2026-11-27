import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Star, 
  Send, 
  Check, 
  AlertCircle, 
  MessageSquare, 
  Building,
  UserCheck,
  Sparkles,
  HeartHandshake,
  MessageCircle,
  Clock,
  CheckCircle2,
  ThumbsUp,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CustomerFeedback() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const urlHotelId = searchParams.get('hotelId');

  const [hotels, setHotels] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [cleanlinessRating, setCleanlinessRating] = useState(5);
  const [staffRating, setStaffRating] = useState(5);
  const [category, setCategory] = useState('Staff Service');
  const [comment, setComment] = useState('');
  
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // 1. Initial Load: Fetch Hotels, Customer Bookings, and Customer's Past Reviews
  const fetchInitialData = async () => {
    setLoadingInitial(true);
    try {
      // Use allSettled to ensure failure of one doesn't break the entire form
      const [hotelsRes, bookingsRes, feedbacksRes] = await Promise.allSettled([
        api.get('/hotels'),
        api.get('/bookings'),
        user?._id ? api.get(`/feedback?customerId=${user._id}`) : Promise.resolve({ data: { success: true, data: [] } })
      ]);

      let loadedHotels = [];
      if (hotelsRes.status === 'fulfilled' && hotelsRes.value.data?.success) {
        loadedHotels = hotelsRes.value.data.data || [];
        setHotels(loadedHotels);
      }

      let loadedBookings = [];
      if (bookingsRes.status === 'fulfilled' && bookingsRes.value.data?.success) {
        loadedBookings = bookingsRes.value.data.data || [];
        setMyBookings(loadedBookings);
      }

      if (feedbacksRes.status === 'fulfilled' && feedbacksRes.value.data?.success) {
        setMyFeedbacks(feedbacksRes.value.data.data || []);
      }

      // Determine initial selected hotel
      if (urlHotelId && loadedHotels.some(h => String(h._id) === String(urlHotelId))) {
        setSelectedHotelId(urlHotelId);
      } else if (loadedBookings.length > 0) {
        const latestBookingHotel = loadedBookings[0].hotelId;
        const exists = loadedHotels.some(h => String(h._id) === String(latestBookingHotel));
        if (exists) {
          setSelectedHotelId(latestBookingHotel);
        } else if (loadedHotels.length > 0) {
          setSelectedHotelId(loadedHotels[0]._id);
        }
      } else if (loadedHotels.length > 0) {
        setSelectedHotelId(loadedHotels[0]._id);
      }
    } catch (err) {
      console.error('Failed to load initial feedback data:', err);
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  // 2. Load Staff dynamically whenever selectedHotelId changes
  useEffect(() => {
    if (!selectedHotelId) {
      setStaffList([]);
      setSelectedStaffId('');
      return;
    }

    const fetchStaffForHotel = async () => {
      setLoadingStaff(true);
      try {
        const res = await api.get(`/staff?hotelId=${selectedHotelId}`);
        if (res.data.success) {
          setStaffList(res.data.data || []);
        } else {
          setStaffList([]);
        }
      } catch (err) {
        console.error('Failed to fetch staff for hotel:', err);
        setStaffList([]);
      } finally {
        setLoadingStaff(false);
        // Default to no specific staff member (general hotel review)
        setSelectedStaffId('');
      }
    };

    fetchStaffForHotel();
  }, [selectedHotelId]);

  // Refresh customer feedback history
  const reloadMyFeedbacks = async () => {
    if (!user?._id) return;
    try {
      const res = await api.get(`/feedback?customerId=${user._id}`);
      if (res.data.success) {
        setMyFeedbacks(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to reload feedbacks:', err);
    }
  };

  const handleDeleteFeedback = async (id) => {
    if (!window.confirm('Are you sure you want to remove this review?')) return;
    try {
      const res = await api.delete(`/feedback/${id}`);
      if (res.data.success) {
        setMyFeedbacks(prev => prev.filter(f => f._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete review:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!selectedHotelId) {
      setError('Please select a hotel property to review.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a brief comment describing your stay experience.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const payload = {
        hotelId: selectedHotelId,
        staffId: selectedStaffId || undefined,
        rating: Number(rating),
        cleanlinessRating: Number(cleanlinessRating),
        staffRating: Number(staffRating),
        category,
        comment: comment.trim()
      };

      const res = await api.post('/feedback', payload);

      if (res.data.success) {
        setSubmitted(true);
        try {
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } catch (e) {}
        // Reload feedback history so the new review immediately appears below
        reloadMyFeedbacks();
      }
    } catch (err) {
      console.error('Feedback submit error:', err);
      setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const ratingDescriptions = {
    5: 'Exceptional — 5 Stars ★★★★★',
    4: 'Very Good — 4 Stars ★★★★☆',
    3: 'Average — 3 Stars ★★★☆☆',
    2: 'Needs Improvement — 2 Stars ★★☆☆☆',
    1: 'Disappointing — 1 Star ★☆☆☆☆'
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-12">
      {/* Header Banner */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-600" />
            Guest Hospitality Reviews
          </span>
        </div>
        <h1 className="text-2xl font-serif font-bold text-slate-900">
          Rate & Review Your Hotel Experience
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Your feedback directly supports hotel management and honors dedicated staff members who made your stay memorable.
        </p>
      </div>

      {/* Main Review Card */}
      {submitted ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-4 shadow-sm bg-gradient-to-b from-white to-emerald-50/20">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h3 className="text-xl font-serif font-bold text-slate-900">
            Thank You for Your Valuable Review!
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Your review and staff appreciation have been successfully recorded in the system. The hotel administration and team members deeply appreciate your feedback.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setSubmitted(false);
                setComment('');
                setError('');
              }}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
            >
              Submit Another Review
            </button>
            <Link
              to="/customer/bookings"
              className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors"
            >
              View My Bookings
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Hotel Selector */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-brand-600" />
                <span>Select Hotel Stayed At *</span>
              </label>
              {hotels.length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                  {loadingInitial ? 'Loading available hotel properties...' : 'No hotels found.'}
                </div>
              ) : (
                <select
                  value={selectedHotelId}
                  onChange={(e) => setSelectedHotelId(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-slate-800"
                  required
                >
                  {hotels.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} — {h.city || 'India'}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Overall Star Rating */}
            <div className="p-5 bg-gradient-to-br from-amber-50/50 to-orange-50/30 rounded-2xl border border-amber-100/80 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase text-slate-800">
                  Overall Stay Rating *
                </label>
                <span className="text-xs font-bold text-amber-700">
                  {ratingDescriptions[hoverRating || rating]}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= (hoverRating || rating);
                  return (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1.5 text-amber-400 hover:scale-115 transition-transform focus:outline-none"
                      title={`${star} Star`}
                    >
                      <Star
                        className={`w-7 h-7 ${
                          isFilled
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Sub-ratings: Cleanliness & Staff Service */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-amber-200/50">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-700">Room Cleanliness:</span>
                    <span className="font-bold text-amber-600">{cleanlinessRating} ★</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={cleanlinessRating}
                    onChange={(e) => setCleanlinessRating(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 (Poor)</span>
                    <span>5 (Spotless)</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-700">Staff Hospitality:</span>
                    <span className="font-bold text-amber-600">{staffRating} ★</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={staffRating}
                    onChange={(e) => setStaffRating(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 (Unhelpful)</span>
                    <span>5 (Excellent)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Commend a specific staff member (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Commend a Specific Staff Member (Optional)</span>
              </label>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-slate-800"
              >
                <option value="">No specific staff member (General Hotel Review)</option>
                {staffList.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} — {s.department || 'Hospitality'} ({s.designation || 'Staff'})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                {loadingStaff
                  ? 'Loading hotel staff members...'
                  : staffList.length > 0
                  ? `Select a staff member from the ${staffList.length} staff at this hotel to give them special recognition.`
                  : 'No specific staff profiles currently registered for this hotel.'}
              </p>
            </div>

            {/* Review Category */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                Feedback Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-slate-800"
              >
                <option value="Staff Service">Staff Hospitality & Service</option>
                <option value="General Stay">General Hotel Stay</option>
                <option value="Food & Dining">Food, Dining & Culinary</option>
                <option value="Room Cleanliness">Room Cleanliness & Amenities</option>
                <option value="Check-in Experience">Check-in / Concierge Experience</option>
              </select>
            </div>

            {/* Review Text */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Your Review & Comments *</span>
                <span className="text-[11px] font-normal text-slate-400">
                  {comment.length} characters
                </span>
              </label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your stay experience, room quality, hospitality, food, and how the team took care of you..."
                className="w-full text-xs p-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || hotels.length === 0}
              className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Submitting Review...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-amber-400" />
                  <span>Submit Verified Guest Review</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Customer's Past Reviews Section */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Your Past Reviews & Commendations
            </h2>
            <p className="text-xs text-slate-500">
              Reviews you have submitted for hotels and staff members.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
            {myFeedbacks.length} {myFeedbacks.length === 1 ? 'Review' : 'Reviews'}
          </span>
        </div>

        {myFeedbacks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-400 text-xs">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-700">No Reviews Submitted Yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Once you submit a review above, it will be saved to your profile and displayed here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {myFeedbacks.map((fb) => (
              <div
                key={fb._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-serif font-bold text-sm text-slate-900">
                      {fb.hotelName || 'Hotel Property'}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        {fb.category || 'General Stay'}
                      </span>
                      <span>•</span>
                      <span>{new Date(fb.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span className="text-xs font-bold text-amber-800">
                        {fb.rating}.0 / 5
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteFeedback(fb._id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete your review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub ratings */}
                <div className="flex flex-wrap gap-4 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400">Cleanliness:</span>{' '}
                    <span className="font-bold text-slate-800">{fb.cleanlinessRating || 5} ★</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Staff Service:</span>{' '}
                    <span className="font-bold text-slate-800">{fb.staffRating || 5} ★</span>
                  </div>
                  {fb.staffName && (
                    <div className="text-emerald-700 font-semibold flex items-center gap-1">
                      <UserCheck className="w-3 h-3" />
                      <span>Commended: {fb.staffName}</span>
                    </div>
                  )}
                </div>

                {/* Review Text */}
                <p className="text-xs text-slate-700 italic bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  "{fb.comment}"
                </p>

                {/* Admin Management Reply if exists */}
                {fb.reply && (
                  <div className="mt-2 p-3 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                      <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                      <span>Hotel Management Response</span>
                    </div>
                    <p className="text-xs text-blue-800 leading-relaxed">
                      {fb.reply}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
