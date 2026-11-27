const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    cleanlinessRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    staffRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    category: {
      type: String,
      enum: ['General Stay', 'Staff Service', 'Food & Dining', 'Room Cleanliness', 'Check-in Experience'],
      default: 'General Stay'
    },
    comment: {
      type: String,
      required: true
    },
    reply: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
