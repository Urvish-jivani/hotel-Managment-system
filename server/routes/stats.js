const express = require('express');
const router = express.Router();
const Hotel = require('../models/Hotel');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Bill = require('../models/Bill');
const Feedback = require('../models/Feedback');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/stats/public
// @desc    Public overview statistics for Home landing page and guest dashboard
router.get('/public', async (req, res) => {
  try {
    if (getIsConnected()) {
      const totalHotels = await Hotel.countDocuments();
      const totalRooms = await Room.countDocuments();
      const totalStaff = await User.countDocuments({ role: 'staff' });
      const totalCustomers = await User.countDocuments({ role: 'customer' });
      const totalBookings = await Booking.countDocuments();

      res.json({
        success: true,
        data: {
          totalHotels,
          totalRooms,
          totalStaff,
          totalCustomers,
          totalBookings
        }
      });
    } else {
      const hotels = mockStore.getHotels();
      res.json({
        success: true,
        data: {
          totalHotels: hotels.length,
          totalRooms: mockStore.rooms.length,
          totalStaff: mockStore.users.filter(u => u.role === 'staff').length,
          totalCustomers: mockStore.users.filter(u => u.role === 'customer').length,
          totalBookings: mockStore.bookings.length
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/stats/superadmin
// @desc    Dashboard overview statistics for Super Admin
router.get('/superadmin', protect, authorize('superadmin'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const totalHotels = await Hotel.countDocuments();
      const hotels = await Hotel.find().select('name city monthlyRevenue totalRevenue starRating');
      const totalRooms = await Room.countDocuments();
      const bookedRooms = await Room.countDocuments({ status: 'booked' });
      const availableRooms = await Room.countDocuments({ status: 'available' });
      const totalBookings = await Booking.countDocuments();
      const totalStaff = await User.countDocuments({ role: 'staff' });
      const totalCustomers = await User.countDocuments({ role: 'customer' });

      const totalMonthlyIncome = hotels.reduce((sum, h) => sum + (h.monthlyRevenue || 0), 0);
      const totalGrossRevenue = hotels.reduce((sum, h) => sum + (h.totalRevenue || 0), 0);
      const occupancyRate = totalRooms > 0 ? Math.round((bookedRooms / totalRooms) * 100) : 0;

      res.json({
        success: true,
        data: {
          totalHotels,
          totalMonthlyIncome,
          totalGrossRevenue,
          totalRooms,
          availableRooms,
          bookedRooms,
          occupancyRate,
          totalBookings,
          totalStaff,
          totalCustomers,
          hotelsRevenueList: hotels
        }
      });
    } else {
      const hotels = mockStore.getHotels();
      const totalRooms = mockStore.rooms.length;
      const bookedRooms = mockStore.rooms.filter(r => r.status === 'booked').length;
      const availableRooms = mockStore.rooms.filter(r => r.status === 'available').length;
      const totalMonthlyIncome = hotels.reduce((sum, h) => sum + (h.monthlyRevenue || 0), 0);
      const totalGrossRevenue = hotels.reduce((sum, h) => sum + (h.totalRevenue || 0), 0);
      const occupancyRate = totalRooms > 0 ? Math.round((bookedRooms / totalRooms) * 100) : 0;

      res.json({
        success: true,
        data: {
          totalHotels: hotels.length,
          totalMonthlyIncome,
          totalGrossRevenue,
          totalRooms,
          availableRooms,
          bookedRooms,
          occupancyRate,
          totalBookings: mockStore.bookings.length,
          totalStaff: mockStore.users.filter(u => u.role === 'staff').length,
          totalCustomers: mockStore.users.filter(u => u.role === 'customer').length,
          hotelsRevenueList: hotels.map(h => ({
            _id: h._id,
            name: h.name,
            city: h.city,
            monthlyRevenue: h.monthlyRevenue,
            totalRevenue: h.totalRevenue,
            starRating: h.starRating
          }))
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/stats/admin
// @desc    Dashboard overview statistics for Hotel Admin
router.get('/admin', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const hotelId = req.user.role === 'admin' ? req.user.hotelId : req.query.hotelId;

    if (!hotelId) {
      return res.status(400).json({ success: false, message: 'Hotel ID is required' });
    }

    if (getIsConnected()) {
      const hotel = await Hotel.findById(hotelId);
      const rooms = await Room.find({ hotelId });
      const totalRooms = rooms.length;
      const availableRooms = rooms.filter(r => r.status === 'available').length;
      const bookedRooms = rooms.filter(r => r.status === 'booked').length;
      const cleaningRooms = rooms.filter(r => r.status === 'cleaning' || r.status === 'maintenance').length;
      const occupancyRate = totalRooms > 0 ? Math.round((bookedRooms / totalRooms) * 100) : 0;

      const staffCount = await User.countDocuments({ role: 'staff', hotelId });
      const customersCount = await User.countDocuments({ role: 'customer' });
      const bookingsCount = await Booking.countDocuments({ hotelId });
      const activeBookings = await Booking.countDocuments({ hotelId, status: { $in: ['confirmed', 'checked_in'] } });
      const bills = await Bill.find({ hotelId });
      const pendingBills = bills.filter(b => b.paymentStatus === 'pending').length;
      const totalCollected = bills.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + b.totalAmount, 0);

      const feedbacks = await Feedback.find({ hotelId });
      const avgRating = feedbacks.length > 0
        ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
        : null;

      res.json({
        success: true,
        data: {
          hotelName: hotel ? hotel.name : 'Hotel',
          hotelCity: hotel ? hotel.city : '',
          monthlyRevenue: hotel ? (Number(hotel.monthlyRevenue) || totalCollected || 0) : totalCollected,
          totalRevenue: hotel ? (Number(hotel.totalRevenue) || (totalCollected * 6) || 0) : 0,
          totalRooms,
          availableRooms,
          bookedRooms,
          cleaningRooms,
          occupancyRate,
          staffCount,
          customersCount,
          bookingsCount,
          activeBookings,
          pendingBills,
          avgRating: avgRating ? Number(avgRating) : 0,
          feedbacksCount: feedbacks.length
        }
      });
    } else {
      const hotel = mockStore.getHotelById(hotelId);
      const rooms = mockStore.getRooms(hotelId);
      const totalRooms = rooms.length;
      const availableRooms = rooms.filter(r => r.status === 'available').length;
      const bookedRooms = rooms.filter(r => r.status === 'booked').length;
      const cleaningRooms = rooms.filter(r => r.status === 'cleaning' || r.status === 'maintenance').length;
      const occupancyRate = totalRooms > 0 ? Math.round((bookedRooms / totalRooms) * 100) : 0;

      const staffCount = mockStore.users.filter(u => u.role === 'staff' && (u.hotelId === hotelId || String(u.hotelId) === String(hotelId))).length;
      const customersCount = mockStore.users.filter(u => u.role === 'customer').length;
      const hotelBookings = mockStore.getBookings({ hotelId });
      const activeBookings = hotelBookings.filter(b => b.status === 'confirmed' || b.status === 'checked_in').length;
      const bills = mockStore.getBills({ hotelId });
      const pendingBills = bills.filter(b => b.paymentStatus === 'pending').length;

      const feedbacks = mockStore.getFeedbacks({ hotelId });
      const avgRating = feedbacks.length > 0
        ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
        : null;

      res.json({
        success: true,
        data: {
          hotelName: hotel ? hotel.name : 'Hotel',
          hotelCity: hotel ? hotel.city : '',
          monthlyRevenue: hotel ? (Number(hotel.monthlyRevenue) || 0) : 0,
          totalRevenue: hotel ? (Number(hotel.totalRevenue) || 0) : 0,
          totalRooms,
          availableRooms,
          bookedRooms,
          cleaningRooms,
          occupancyRate,
          staffCount,
          customersCount,
          bookingsCount: hotelBookings.length,
          activeBookings,
          pendingBills,
          avgRating: avgRating ? Number(avgRating) : 0,
          feedbacksCount: feedbacks.length
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
