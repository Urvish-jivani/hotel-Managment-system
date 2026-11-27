const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/rooms
// @desc    Get rooms (filter by hotelId, status, type) with live booking occupancy sync
router.get('/', async (req, res) => {
  try {
    const { hotelId, status, type } = req.query;
    const now = new Date();

    let mongoRooms = [];

    if (getIsConnected()) {
      try {
        // 1. Auto-transition bookings that reached checkout date into 'checked_out' & room into 'cleaning'
        const expiredBookings = await Booking.find({
          status: { $in: ['confirmed', 'checked_in'] },
          checkOutDate: { $lte: now }
        });

        for (const eb of expiredBookings) {
          eb.status = 'checked_out';
          await eb.save();
          if (mongoose.Types.ObjectId.isValid(eb.roomId)) {
            await Room.findByIdAndUpdate(eb.roomId, { status: 'cleaning' });
          }
        }

        // 2. Query rooms safely
        let query = {};
        if (hotelId && mongoose.Types.ObjectId.isValid(hotelId)) {
          query.hotelId = hotelId;
        }
        if (status) query.status = status;
        if (type) query.type = type;

        const foundRooms = await Room.find(query).populate('hotelId', 'name city address starRating');

        // 3. Find active bookings currently residing (now < checkOutDate)
        const activeBookings = await Booking.find({
          status: { $in: ['confirmed', 'checked_in'] },
          checkOutDate: { $gt: now }
        });

        mongoRooms = foundRooms.map(room => {
          const ab = activeBookings.find(b => String(b.roomId) === String(room._id));
          const roomObj = room.toObject();
          if (ab) {
            roomObj.activeBooking = {
              bookingNumber: ab.bookingNumber,
              guestName: ab.guestName,
              checkInDate: ab.checkInDate,
              checkOutDate: ab.checkOutDate,
              totalNights: ab.totalNights
            };
            roomObj.status = 'booked';
          }
          return roomObj;
        });
      } catch (err) {
        console.warn('Mongo rooms query fallback:', err.message);
      }
    }

    // Always fetch persistent mockStore rooms and sync statuses
    mockStore.syncRoomStatuses();
    let mockRooms = mockStore.getRooms(hotelId);
    if (status) mockRooms = mockRooms.filter(r => r.status === status);
    if (type) mockRooms = mockRooms.filter(r => r.type === type);

    // Merge rooms by ID ensuring zero lost rooms
    const roomMap = new Map();
    mockRooms.forEach(r => roomMap.set(String(r._id), r));
    mongoRooms.forEach(r => roomMap.set(String(r._id), r));

    const finalRooms = Array.from(roomMap.values());
    res.json({ success: true, count: finalRooms.length, data: finalRooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/rooms/:id
// @desc    Get single room
router.get('/:id', async (req, res) => {
  try {
    const now = new Date();

    if (getIsConnected()) {
      const room = await Room.findById(req.params.id).populate('hotelId');
      if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

      const ab = await Booking.findOne({
        roomId: room._id,
        status: { $in: ['confirmed', 'checked_in'] },
        checkOutDate: { $gt: now }
      });

      const roomObj = room.toObject();
      if (ab) {
        roomObj.activeBooking = {
          bookingNumber: ab.bookingNumber,
          guestName: ab.guestName,
          checkInDate: ab.checkInDate,
          checkOutDate: ab.checkOutDate,
          totalNights: ab.totalNights
        };
      }

      res.json({ success: true, data: roomObj });
    } else {
      mockStore.syncRoomStatuses();
      const room = mockStore.getRoomById(req.params.id);
      if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

      const ab = mockStore.bookings.find(b => 
        (b.roomId === room._id || String(b.roomId) === String(room._id)) &&
        (b.status === 'confirmed' || b.status === 'checked_in') &&
        new Date(b.checkOutDate) > now
      );

      const hotel = mockStore.getHotelById(room.hotelId);

      res.json({ 
        success: true, 
        data: {
          ...room,
          hotelName: hotel ? hotel.name : 'Hotel',
          activeBooking: ab ? {
            bookingNumber: ab.bookingNumber,
            guestName: ab.guestName,
            checkInDate: ab.checkInDate,
            checkOutDate: ab.checkOutDate,
            totalNights: ab.totalNights
          } : null
        } 
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/rooms
// @desc    Add new room (Admin / Super Admin)
router.post('/', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { hotelId, roomNumber, type, pricePerNight, floor, capacity, bedType, sizeSqFt, amenities, description, images, status } = req.body;

    // Resolve assigned hotel ID safely, fallback to Royal dine
    const assignedHotelId = (req.user.role === 'admin' && req.user.hotelId) ||
      hotelId ||
      (mockStore.hotels[0]?._id) ||
      'hotel_1795798474423';

    if (!roomNumber || !pricePerNight) {
      return res.status(400).json({ success: false, message: 'Please provide room number and price per night' });
    }

    const roomPayload = {
      hotelId: assignedHotelId,
      roomNumber: String(roomNumber).trim(),
      type: type || 'Deluxe',
      pricePerNight: Number(pricePerNight),
      floor: Number(floor) || 1,
      capacity: Number(capacity) || 2,
      bedType: bedType || 'King Bed',
      sizeSqFt: Number(sizeSqFt) || 400,
      status: status || 'available',
      amenities: amenities || ['Wi-Fi', 'Air Conditioning', '4K TV', 'Attached Luxury Bath'],
      description: description || '',
      images: images && images.length ? images : [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
      ]
    };

    let createdRoom = null;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(assignedHotelId)) {
      try {
        createdRoom = await Room.create(roomPayload);
      } catch (mongoErr) {
        console.warn('Mongo Room.create error:', mongoErr.message);
      }
    }

    // Always persist into mockStore
    if (createdRoom && createdRoom._id) {
      roomPayload._id = String(createdRoom._id);
    }
    const mockRoom = mockStore.addRoom(roomPayload);
    if (!createdRoom) {
      createdRoom = mockRoom;
    }

    res.status(201).json({ success: true, message: 'Room added successfully!', data: createdRoom });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/rooms/:id
// @desc    Update room details or status (Admin / SuperAdmin / Staff)
router.put('/:id', protect, authorize('admin', 'superadmin', 'staff'), async (req, res) => {
  try {
    const roomId = req.params.id;
    const now = new Date();

    // Check if room has an active guest stay that has not checked out yet
    let activeBooking = null;
    let currentRoom = null;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(roomId)) {
      try {
        currentRoom = await Room.findById(roomId);
        if (currentRoom) {
          activeBooking = await Booking.findOne({
            roomId,
            status: { $in: ['confirmed', 'checked_in'] },
            checkOutDate: { $gt: now }
          });
        }
      } catch (e) {}
    }

    if (!currentRoom) {
      mockStore.syncRoomStatuses();
      currentRoom = mockStore.getRoomById(roomId);
      if (currentRoom) {
        activeBooking = mockStore.bookings.find(b => 
          (b.roomId === roomId || String(b.roomId) === String(roomId)) &&
          (b.status === 'confirmed' || b.status === 'checked_in') &&
          new Date(b.checkOutDate) > now
        );
      }
    }

    if (!currentRoom) return res.status(404).json({ success: false, message: 'Room not found' });

    // STRICT LOCKOUT: If room is currently occupied by a guest until checkout date, staff CANNOT modify it!
    if (activeBooking && req.user.role === 'staff') {
      const formattedCheckout = new Date(activeBooking.checkOutDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      return res.status(403).json({
        success: false,
        message: `Action locked: Room #${currentRoom.roomNumber} is currently occupied by guest until ${formattedCheckout}. Staff housekeeping is prohibited until guest checkout.`
      });
    }

    let updatedRoom = null;
    if (getIsConnected() && mongoose.Types.ObjectId.isValid(roomId)) {
      try {
        updatedRoom = await Room.findByIdAndUpdate(roomId, req.body, { new: true });
      } catch (e) {}
    }

    const mockUpdated = mockStore.updateRoom(roomId, req.body);
    if (!updatedRoom) {
      updatedRoom = mockUpdated;
    }

    res.json({ success: true, message: 'Room updated successfully!', data: updatedRoom });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/rooms/:id
// @desc    Delete room (Admin / Super Admin)
router.delete('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const roomId = req.params.id;
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(roomId)) {
      const room = await Room.findByIdAndDelete(roomId);
      if (room) deleted = true;
    }

    const mockDeleted = mockStore.deleteRoom(roomId);
    if (mockDeleted) deleted = true;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    res.json({ success: true, message: 'Room deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
