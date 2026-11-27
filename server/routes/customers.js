const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Bill = require('../models/Bill');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/customers
// @desc    Get all registered customer details with bookings stats (Admin, Super Admin, Staff)
router.get('/', protect, authorize('admin', 'superadmin', 'staff'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });

      const augmented = await Promise.all(customers.map(async (c) => {
        const bookingCount = await Booking.countDocuments({ customerId: c._id });
        const bills = await Bill.find({ customerId: c._id });
        const totalSpent = bills.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
        return {
          ...c.toObject(),
          totalBookings: bookingCount,
          totalSpent
        };
      }));

      // Merge mockStore dynamic customers as well
      const mockCustomers = mockStore.getCustomers();
      const map = new Map();
      mockCustomers.forEach(mc => map.set(String(mc._id), mc));
      augmented.forEach(ac => map.set(String(ac._id), ac));
      const combined = Array.from(map.values());

      return res.json({ success: true, count: combined.length, data: combined });
    } else {
      const customers = mockStore.getCustomers();
      return res.json({ success: true, count: customers.length, data: customers });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete a customer account (Admin & Super Admin)
router.delete('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const customerId = req.params.id;
    let customerName = '';
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(customerId)) {
      const customer = await User.findOne({ _id: customerId, role: 'customer' });
      if (customer) {
        customerName = customer.name;
        await User.findByIdAndDelete(customerId);
        deleted = true;
      }
    }

    const mockCustomer = mockStore.users.find(u => (u._id === customerId || String(u._id) === String(customerId)) && u.role === 'customer');
    if (mockCustomer) {
      customerName = customerName || mockCustomer.name;
    }
    const mockDeleted = mockStore.deleteCustomer(customerId);
    if (mockDeleted) deleted = true;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Customer account not found' });
    }

    return res.json({
      success: true,
      message: `Customer account "${customerName || 'Customer'}" deleted successfully!`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
