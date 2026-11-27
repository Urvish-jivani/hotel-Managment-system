const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
const Room = require('../models/Room');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/hotels
// @desc    Get all hotels (Public)
router.get('/', async (req, res) => {
  try {
    if (getIsConnected()) {
      const hotels = await Hotel.find().populate('adminId', 'name email phone');
      res.json({ success: true, count: hotels.length, data: hotels });
    } else {
      const hotels = mockStore.getHotels();
      res.json({ success: true, count: hotels.length, data: hotels });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/hotels/:id
// @desc    Get single hotel by ID
router.get('/:id', async (req, res) => {
  try {
    if (getIsConnected()) {
      const hotel = await Hotel.findById(req.params.id).populate('adminId', 'name email phone');
      if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
      res.json({ success: true, data: hotel });
    } else {
      const hotel = mockStore.getHotelById(req.params.id);
      if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
      res.json({ success: true, data: hotel });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/hotels
// @desc    Insert new hotel (Super Admin only)
router.post('/', protect, authorize('superadmin'), async (req, res) => {
  try {
    const { name, code, tagline, description, address, city, state, country, starRating, contactEmail, contactPhone, amenities, monthlyRevenue, images, bankDetails } = req.body;

    if (!name || !city || !contactEmail || !contactPhone) {
      return res.status(400).json({ success: false, message: 'Please provide name, city, contact email and phone' });
    }

    if (getIsConnected()) {
      const hotel = await Hotel.create({
        name,
        code: code || ('HTL-' + Math.floor(100 + Math.random() * 900)),
        tagline,
        description,
        address: address || city,
        city,
        state,
        country: country || 'India',
        starRating: Number(starRating) || 4,
        contactEmail,
        contactPhone,
        amenities: amenities || ['Free WiFi', 'Pool', 'Restaurant', 'Room Service'],
        images: images && images.length ? images : [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
        ],
        monthlyRevenue: Number(monthlyRevenue) || 0,
        totalRevenue: (Number(monthlyRevenue) || 0) * 8,
        bankDetails
      });
      res.status(201).json({ success: true, message: 'New hotel added successfully!', data: hotel });
    } else {
      const hotel = mockStore.addHotel({
        name,
        code: code || ('HTL-' + Math.floor(100 + Math.random() * 900)),
        tagline,
        description,
        address: address || city,
        city,
        state,
        country: country || 'India',
        starRating: Number(starRating) || 4,
        contactEmail,
        contactPhone,
        amenities,
        images,
        monthlyRevenue: Number(monthlyRevenue) || 0,
        bankDetails
      });
      res.status(201).json({ success: true, message: 'New hotel added successfully!', data: hotel });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/hotels/:id
// @desc    Update hotel details (Super Admin or Hotel Admin)
router.put('/:id', protect, authorize('superadmin', 'admin'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
      res.json({ success: true, message: 'Hotel updated successfully!', data: hotel });
    } else {
      const hotel = mockStore.updateHotel(req.params.id, req.body);
      if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
      res.json({ success: true, message: 'Hotel updated successfully!', data: hotel });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/hotels/:id
// @desc    Delete hotel (Super Admin only)
router.delete('/:id', protect, authorize('superadmin'), async (req, res) => {
  try {
    const hotelId = req.params.id;
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(hotelId)) {
      const hotel = await Hotel.findByIdAndDelete(hotelId);
      if (hotel) {
        await Room.deleteMany({ hotelId });
        deleted = true;
      }
    }

    const mockDeleted = mockStore.deleteHotel(hotelId);
    if (mockDeleted) deleted = true;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    res.json({ success: true, message: 'Hotel and associated rooms deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
