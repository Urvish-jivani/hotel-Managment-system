const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide hotel name'],
      trim: true
    },
    code: {
      type: String,
      unique: true,
      trim: true,
      uppercase: true
    },
    tagline: {
      type: String,
      default: 'Luxury & Comfort Redefined'
    },
    description: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      default: ''
    },
    country: {
      type: String,
      default: 'India'
    },
    zipCode: {
      type: String,
      default: ''
    },
    starRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4
    },
    contactEmail: {
      type: String,
      required: true
    },
    contactPhone: {
      type: String,
      required: true
    },
    images: {
      type: [String],
      default: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
      ]
    },
    amenities: {
      type: [String],
      default: ['Free WiFi', 'Swimming Pool', 'Spa & Wellness', 'Fine Dining Restaurant', '24/7 Room Service', 'Gym & Fitness', 'Free Valet Parking', 'Airport Shuttle']
    },
    totalRooms: {
      type: Number,
      default: 0
    },
    monthlyRevenue: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    bankDetails: {
      accountHolder: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      bankName: { type: String, default: '' },
      ifscCode: { type: String, default: '' }
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance'],
      default: 'active'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hotel', hotelSchema);
