const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/feedback
// @desc    Get feedbacks (Public/Admin/Staff/Customer)
router.get('/', async (req, res) => {
  try {
    const { hotelId, staffId, customerId } = req.query;
    let filter = {};
    if (hotelId && hotelId !== 'undefined') filter.hotelId = hotelId;
    if (staffId && staffId !== 'undefined') filter.staffId = staffId;
    if (customerId && customerId !== 'undefined') filter.customerId = customerId;

    if (getIsConnected()) {
      const rawFeedbacks = await Feedback.find(filter)
        .populate('customerId', 'name avatar')
        .populate('staffId', 'name department designation')
        .populate('hotelId', 'name city')
        .sort({ createdAt: -1 });

      const feedbacks = rawFeedbacks.map(fb => {
        const obj = fb.toObject();
        return {
          ...obj,
          customerName: obj.customerId?.name || obj.customerName || 'Guest User',
          customerAvatar: obj.customerId?.avatar || '',
          staffName: obj.staffId?.name || obj.staffName || '',
          hotelName: obj.hotelId?.name || obj.hotelName || 'Hotel'
        };
      });

      res.json({ success: true, count: feedbacks.length, data: feedbacks });
    } else {
      const feedbacks = mockStore.getFeedbacks(filter);
      res.json({ success: true, count: feedbacks.length, data: feedbacks });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/feedback
// @desc    Customer submit feedback for hotel & staff
router.post('/', protect, authorize('customer', 'admin', 'superadmin'), async (req, res) => {
  try {
    const { hotelId, bookingId, staffId, rating, cleanlinessRating, staffRating, category, comment } = req.body;

    if (!hotelId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide rating, hotel, and comments' });
    }

    if (getIsConnected()) {
      const feedback = await Feedback.create({
        hotelId,
        customerId: req.user._id,
        bookingId: bookingId || null,
        staffId: staffId || null,
        rating: Number(rating),
        cleanlinessRating: Number(cleanlinessRating) || 5,
        staffRating: Number(staffRating) || 5,
        category: category || 'General Stay',
        comment
      });

      res.status(201).json({ success: true, message: 'Thank you for your valuable feedback!', data: feedback });
    } else {
      const feedback = mockStore.addFeedback({
        hotelId,
        customerId: req.user._id,
        bookingId: bookingId || null,
        staffId: staffId || null,
        rating: Number(rating),
        cleanlinessRating: Number(cleanlinessRating) || 5,
        staffRating: Number(staffRating) || 5,
        category: category || 'General Stay',
        comment
      });

      res.status(201).json({ success: true, message: 'Thank you for your valuable feedback!', data: feedback });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/feedback/:id/reply
// @desc    Admin reply to feedback
router.put('/:id/reply', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { reply } = req.body;
    if (getIsConnected()) {
      const feedback = await Feedback.findByIdAndUpdate(req.params.id, { reply }, { new: true });
      if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
      res.json({ success: true, message: 'Reply posted successfully', data: feedback });
    } else {
      const fb = mockStore.feedbacks.find(f => f._id === req.params.id);
      if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found' });
      fb.reply = reply;
      res.json({ success: true, message: 'Reply posted successfully', data: fb });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/feedback/:id
// @desc    Delete a review (Admin, SuperAdmin, or author Customer)
router.delete('/:id', protect, authorize('admin', 'superadmin', 'customer'), async (req, res) => {
  try {
    const feedbackId = req.params.id;
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(feedbackId)) {
      const feedback = await Feedback.findById(feedbackId);
      if (feedback) {
        if (req.user.role === 'customer' && String(feedback.customerId) !== String(req.user._id)) {
          return res.status(403).json({ success: false, message: 'Not authorized to delete this feedback' });
        }
        await feedback.deleteOne();
        deleted = true;
      }
    }

    const mockFb = mockStore.feedbacks.find(f => f._id === feedbackId || String(f._id) === String(feedbackId));
    if (mockFb) {
      if (req.user.role === 'customer' && String(mockFb.customerId) !== String(req.user._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this feedback' });
      }
      mockStore.deleteFeedback(feedbackId);
      deleted = true;
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    res.json({ success: true, message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
