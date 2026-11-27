const express = require('express');
const router = express.Router();
const Salary = require('../models/Salary');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/salaries
// @desc    Get salary records (Staff: own records; Admin: hotel staff records; SuperAdmin: all)
router.get('/', protect, authorize('staff', 'admin', 'superadmin'), async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'staff') {
      filter.staffId = req.user._id;
    } else if (req.user.role === 'admin') {
      filter.hotelId = req.user.hotelId;
    }

    if (req.query.staffId && req.user.role !== 'staff') {
      filter.staffId = req.query.staffId;
    }

    if (getIsConnected()) {
      const salaries = await Salary.find(filter)
        .populate('staffId', 'name email phone department designation')
        .populate('hotelId', 'name city')
        .sort({ year: -1, createdAt: -1 });

      res.json({ success: true, count: salaries.length, data: salaries });
    } else {
      const salaries = mockStore.getSalaries(filter);
      res.json({ success: true, count: salaries.length, data: salaries });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/salaries
// @desc    Issue / Record monthly staff salary (Admin / Super Admin)
router.post('/', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { staffId, hotelId, month, year, baseSalary, bonus, deductions, remarks, paymentMethod, status } = req.body;

    const assignedHotelId = req.user.role === 'admin' ? req.user.hotelId : (hotelId || req.user.hotelId);

    if (!staffId || !month || !baseSalary) {
      return res.status(400).json({ success: false, message: 'Please provide staff, month, and base salary' });
    }

    const base = Number(baseSalary);
    const bon = Number(bonus) || 0;
    const ded = Number(deductions) || 0;
    const net = base + bon - ded;

    // Enforce 15-day salary payment restriction
    const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);

    if (getIsConnected()) {
      const recentSalary = await Salary.findOne({
        staffId,
        status: 'paid',
        $or: [
          { paymentDate: { $gte: fifteenDaysAgo } },
          { createdAt: { $gte: fifteenDaysAgo } }
        ]
      }).sort({ paymentDate: -1, createdAt: -1 });

      if (recentSalary) {
        const lastDate = new Date(recentSalary.paymentDate || recentSalary.createdAt);
        const daysElapsed = Math.floor((Date.now() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        const daysRemaining = Math.max(1, 15 - daysElapsed);
        return res.status(400).json({
          success: false,
          message: `Salary for this staff member was already disbursed on ${lastDate.toLocaleDateString()}. Next salary payment can only be made after 15 days (${daysRemaining} day${daysRemaining > 1 ? 's' : ''} remaining).`
        });
      }

      const salaryRecord = await Salary.create({
        hotelId: assignedHotelId,
        staffId,
        month,
        year: Number(year) || new Date().getFullYear(),
        baseSalary: base,
        bonus: bon,
        deductions: ded,
        netSalary: net,
        status: status || 'paid',
        paymentMethod: paymentMethod || 'Bank Transfer',
        remarks: remarks || 'Monthly regular salary disbursement',
        paymentDate: new Date()
      });

      res.status(201).json({ success: true, message: 'Salary recorded successfully!', data: salaryRecord });
    } else {
      try {
        const salaryRecord = mockStore.addSalary({
          hotelId: assignedHotelId,
          staffId,
          month,
          year: Number(year) || new Date().getFullYear(),
          baseSalary: base,
          bonus: bon,
          deductions: ded,
          status: status || 'paid',
          paymentMethod: paymentMethod || 'Bank Transfer',
          remarks
        });

        res.status(201).json({ success: true, message: 'Salary recorded successfully!', data: salaryRecord });
      } catch (err) {
        return res.status(err.statusCode || 400).json({ success: false, message: err.message });
      }
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
