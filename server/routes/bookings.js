const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Bill = require('../models/Bill');
const Hotel = require('../models/Hotel');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/bookings
// @desc    Get bookings (role-based: superadmin gets all, admin gets hotel bookings, customer gets theirs)
router.get('/', protect, async (req, res) => {
  try {
    const { hotelId, customerId } = req.query;

    let filter = {};
    if (req.user.role === 'customer') {
      filter.customerId = req.user._id;
    } else if (req.user.role === 'admin') {
      filter.hotelId = req.user.hotelId || hotelId;
    } else if (req.user.role === 'staff') {
      filter.hotelId = req.user.hotelId;
    } else if (hotelId) {
      filter.hotelId = hotelId;
    }

    if (customerId && req.user.role !== 'customer') {
      filter.customerId = customerId;
    }

    let bookings = [];
    const canQueryMongo = getIsConnected() &&
      (!filter.hotelId || mongoose.Types.ObjectId.isValid(filter.hotelId)) &&
      (!filter.customerId || mongoose.Types.ObjectId.isValid(filter.customerId));

    if (canQueryMongo) {
      try {
        bookings = await Booking.find(filter)
          .populate('hotelId', 'name city address')
          .populate('roomId', 'roomNumber type pricePerNight')
          .populate('customerId', 'name email phone')
          .sort({ createdAt: -1 });
      } catch (e) {
        console.warn('Mongo booking query fallback:', e.message);
      }
    }

    if (!bookings || bookings.length === 0) {
      bookings = mockStore.getBookings(filter);
    }

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/bookings
// @desc    Create booking and generate bill automatically
router.post('/', protect, async (req, res) => {
  try {
    const {
      hotelId,
      roomId,
      checkInDate,
      checkOutDate,
      totalNights,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      specialRequests,
      pricePerNight,
      totalAmount,
      paymentMethod
    } = req.body;

    if (!roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ success: false, message: 'Please provide all booking details' });
    }

    // Verify room is available before booking
    let room = null;
    if (getIsConnected() && mongoose.Types.ObjectId.isValid(roomId)) {
      try {
        room = await Room.findById(roomId);
      } catch (e) {}
    }
    if (!room) {
      mockStore.syncRoomStatuses();
      room = mockStore.getRoomById(roomId);
    }

    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (room.status !== 'available') {
      return res.status(400).json({ 
        success: false, 
        message: `Room #${room.roomNumber} is currently ${room.status === 'booked' ? 'occupied' : 'under housekeeping'} and is not available until check-out and cleaning are completed.` 
      });
    }

    const assignedHotelId = hotelId || room.hotelId || (mockStore.hotels[0]?._id) || 'hotel_1795798474423';

    const bookingPayload = {
      hotelId: assignedHotelId,
      roomId,
      customerId: req.user._id,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      totalNights: Number(totalNights) || 1,
      guests: Number(guests) || 2,
      guestName: guestName || req.user.name,
      guestEmail: guestEmail || req.user.email,
      guestPhone: guestPhone || req.user.phone || '+91 99999 99999',
      specialRequests: specialRequests || '',
      pricePerNight: Number(pricePerNight),
      totalAmount: Number(totalAmount),
      paymentMethod: paymentMethod || 'Credit Card'
    };

    const canUseMongo = getIsConnected() &&
      mongoose.Types.ObjectId.isValid(hotelId) &&
      mongoose.Types.ObjectId.isValid(roomId) &&
      mongoose.Types.ObjectId.isValid(req.user._id);

    if (canUseMongo) {
      try {
        const bookingNumber = 'BK-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
        const booking = await Booking.create({
          ...bookingPayload,
          bookingNumber,
          status: 'confirmed',
          paymentStatus: 'paid'
        });

        // Update room status
        await Room.findByIdAndUpdate(roomId, { status: 'booked' });

        // Generate invoice / Bill
        const invoiceNumber = 'INV-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
        const roomCharges = Number(totalAmount) || 5000;
        const gst = Math.round(roomCharges * 0.12);
        const serviceTax = Math.round(roomCharges * 0.05);
        const discount = 500;
        const finalTotal = roomCharges + gst + serviceTax - discount;

        const bill = await Bill.create({
          invoiceNumber,
          bookingId: booking._id,
          hotelId,
          customerId: req.user._id,
          roomCharges,
          gst,
          serviceTax,
          discount,
          totalAmount: finalTotal,
          paymentMethod: paymentMethod || 'Credit Card',
          paymentStatus: 'paid',
          transactionId: 'TXN-' + Math.floor(100000000 + Math.random() * 900000000)
        });

        // Update hotel revenue
        await Hotel.findByIdAndUpdate(hotelId, {
          $inc: { monthlyRevenue: finalTotal, totalRevenue: finalTotal }
        });

        // Sync into mockStore with identical IDs so duplicate bills are never generated
        mockStore.addBooking({
          ...bookingPayload,
          _id: String(booking._id),
          bookingNumber: booking.bookingNumber,
          billId: String(bill._id),
          invoiceNumber: bill.invoiceNumber
        });

        return res.status(201).json({
          success: true,
          message: 'Room booked successfully! Instant bill generated.',
          data: { booking, bill }
        });
      } catch (mongoErr) {
        console.warn('Mongo booking creation fallback:', mongoErr.message);
      }
    }

    const result = mockStore.addBooking(bookingPayload);
    return res.status(201).json({
      success: true,
      message: 'Room booked successfully! Instant bill generated.',
      data: result
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking status (Admin / Super Admin)
router.put('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;

    if (getIsConnected()) {
      const booking = await Booking.findById(req.params.id);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

      if (status) booking.status = status;
      if (paymentStatus) booking.paymentStatus = paymentStatus;
      await booking.save();

      // Transition room status upon checkout or cancellation
      if (status === 'checked_out') {
        // Guest left -> Room requires housekeeping/cleaning before becoming available again
        await Room.findByIdAndUpdate(booking.roomId, { status: 'cleaning' });
      } else if (status === 'cancelled') {
        await Room.findByIdAndUpdate(booking.roomId, { status: 'available' });
      }

      res.json({ success: true, message: 'Booking updated successfully!', data: booking });
    } else {
      const booking = mockStore.updateBooking(req.params.id, req.body);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      res.json({ success: true, message: 'Booking updated successfully!', data: booking });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Delete booking
router.delete('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const bookingId = req.params.id;
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(bookingId)) {
      const booking = await Booking.findByIdAndDelete(bookingId);
      if (booking) {
        if (booking.roomId && mongoose.Types.ObjectId.isValid(booking.roomId)) {
          await Room.findByIdAndUpdate(booking.roomId, { status: 'available' });
        }
        await Bill.deleteMany({ bookingId });
        deleted = true;
      }
    }

    const mockDeleted = mockStore.deleteBooking(bookingId);
    if (mockDeleted) deleted = true;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, message: 'Booking removed successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
