const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true,
      required: true
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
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
    roomCharges: {
      type: Number,
      required: true
    },
    serviceTax: {
      type: Number,
      default: 0
    },
    gst: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ['Credit Card', 'Debit Card', 'UPI / QR', 'Net Banking', 'Cash at Front Desk'],
      default: 'Credit Card'
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'cancelled'],
      default: 'paid'
    },
    transactionId: {
      type: String,
      default: () => 'TXN' + Math.floor(10000000 + Math.random() * 90000000)
    },
    paidAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bill', billSchema);
