const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/bills
// @desc    Get bills (Admin: hotel bills; Customer: customer bills)
router.get('/', protect, async (req, res) => {
  try {
    const { hotelId, customerId } = req.query;

    let filter = {};
    if (req.user.role === 'customer') {
      filter.customerId = req.user._id;
    } else if (req.user.role === 'admin') {
      filter.hotelId = req.user.hotelId || hotelId;
    } else if (hotelId) {
      filter.hotelId = hotelId;
    }

    if (customerId && req.user.role !== 'customer') {
      filter.customerId = customerId;
    }

    if (getIsConnected()) {
      const bills = await Bill.find(filter)
        .populate('hotelId', 'name city address contactEmail contactPhone')
        .populate('customerId', 'name email phone')
        .populate({
          path: 'bookingId',
          populate: { path: 'roomId', select: 'roomNumber type pricePerNight' }
        })
        .sort({ createdAt: -1 });

      res.json({ success: true, count: bills.length, data: bills });
    } else {
      const bills = mockStore.getBills(filter);
      res.json({ success: true, count: bills.length, data: bills });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/bills/:id
// @desc    Get bill details by ID
router.get('/:id', protect, async (req, res) => {
  try {
    if (getIsConnected()) {
      const bill = await Bill.findById(req.params.id)
        .populate('hotelId')
        .populate('customerId', 'name email phone address')
        .populate({
          path: 'bookingId',
          populate: { path: 'roomId' }
        });

      if (!bill) return res.status(404).json({ success: false, message: 'Invoice not found' });
      res.json({ success: true, data: bill });
    } else {
      const bills = mockStore.getBills();
      const bill = bills.find(b => b._id === req.params.id || b.invoiceNumber === req.params.id);
      if (!bill) return res.status(404).json({ success: false, message: 'Invoice not found' });
      res.json({ success: true, data: bill });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/bills/:id
// @desc    Delete a billing invoice (Admin, SuperAdmin)
router.delete('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const bill = await Bill.findById(req.params.id);
      if (!bill) return res.status(404).json({ success: false, message: 'Billing invoice not found' });

      // Admin can only delete bills for their hotel
      if (req.user.role === 'admin' && String(bill.hotelId) !== String(req.user.hotelId)) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete invoices from other hotels' });
      }

      await bill.deleteOne();
      res.json({ success: true, message: 'Billing invoice deleted successfully' });
    } else {
      const bill = mockStore.bills.find(b => b._id === req.params.id || b.invoiceNumber === req.params.id);
      if (!bill) return res.status(404).json({ success: false, message: 'Billing invoice not found' });

      // Admin can only delete bills for their hotel
      if (req.user.role === 'admin' && String(bill.hotelId) !== String(req.user.hotelId)) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete invoices from other hotels' });
      }

      mockStore.deleteBill(req.params.id);
      res.json({ success: true, message: 'Billing invoice deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
