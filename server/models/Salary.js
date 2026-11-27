const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema(
  {
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    month: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    },
    baseSalary: {
      type: Number,
      required: true
    },
    bonus: {
      type: Number,
      default: 0
    },
    deductions: {
      type: Number,
      default: 0
    },
    netSalary: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['paid', 'pending', 'processing'],
      default: 'paid'
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'Direct Deposit', 'Cheque', 'Cash'],
      default: 'Bank Transfer'
    },
    remarks: {
      type: String,
      default: 'Monthly regular salary disbursement'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Salary', salarySchema);
