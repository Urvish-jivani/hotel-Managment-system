const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['superadmin', 'admin', 'staff', 'customer'],
      default: 'customer'
    },
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      default: null
    },
    phone: {
      type: String,
      default: ''
    },
    // Staff-specific fields
    department: {
      type: String,
      default: 'General'
    },
    designation: {
      type: String,
      default: 'Staff Member'
    },
    salary: {
      type: Number,
      default: 25000
    },
    dutyStatus: {
      type: String,
      enum: ['on_duty', 'off_duty', 'on_leave'],
      default: 'on_duty'
    },
    address: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
