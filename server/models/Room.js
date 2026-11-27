const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['Standard', 'Deluxe', 'Super Deluxe', 'Executive Suite', 'Presidential Suite', 'Family Suite'],
      default: 'Deluxe'
    },
    pricePerNight: {
      type: Number,
      required: true
    },
    floor: {
      type: Number,
      default: 1
    },
    capacity: {
      type: Number,
      default: 2
    },
    bedType: {
      type: String,
      enum: ['King Bed', 'Queen Bed', 'Twin Beds', 'Single Bed', 'Double King'],
      default: 'King Bed'
    },
    sizeSqFt: {
      type: Number,
      default: 350
    },
    amenities: {
      type: [String],
      default: ['High-speed Wi-Fi', 'Smart 4K TV', 'Air Conditioning', 'Mini Bar', 'Tea/Coffee Maker', 'Attached Luxury Bath', 'Work Desk']
    },
    status: {
      type: String,
      enum: ['available', 'booked', 'cleaning', 'maintenance'],
      default: 'available'
    },
    images: {
      type: [String],
      default: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    description: {
      type: String,
      default: 'Elegant and spacious room equipped with modern comfort, premium bedding, and a peaceful ambiance.'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
