const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Hotel = require('../models/Hotel');
const { getIsConnected } = require('../config/db');
const mockStore = require('../utils/mockStore');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/staff
// @desc    Get staff members (Admin gets their hotel staff, SuperAdmin gets all staff, Customer gets hotel staff for feedback)
router.get('/', protect, authorize('admin', 'superadmin', 'staff', 'customer'), async (req, res) => {
  try {
    const hotelId = (req.user.role === 'admin' || req.user.role === 'staff') 
      ? req.user.hotelId 
      : req.query.hotelId;

    if (getIsConnected()) {
      let query = { role: 'staff' };
      if (hotelId) query.hotelId = hotelId;

      if (req.user.role === 'customer') {
        const staffList = await User.find(query).select('_id name department designation hotelId avatar');
        return res.json({ success: true, count: staffList.length, data: staffList });
      }

      const staffList = await User.find(query).populate('hotelId', 'name city').select('-password');
      res.json({ success: true, count: staffList.length, data: staffList });
    } else {
      let staffList = mockStore.users.filter(u => u.role === 'staff');
      if (hotelId) {
        staffList = staffList.filter(u => u.hotelId === hotelId || String(u.hotelId) === String(hotelId));
      }

      if (req.user.role === 'customer') {
        const customerSafeStaff = staffList.map(s => ({
          _id: s._id,
          name: s.name,
          department: s.department,
          designation: s.designation,
          hotelId: s.hotelId,
          avatar: s.avatar || ''
        }));
        return res.json({ success: true, count: customerSafeStaff.length, data: customerSafeStaff });
      }

      const safeStaff = staffList.map(s => {
        const hotel = mockStore.hotels.find(h => h._id === s.hotelId);
        const { password, ...rest } = s;
        return {
          ...rest,
          hotelName: hotel ? hotel.name : 'Unassigned'
        };
      });
      res.json({ success: true, count: safeStaff.length, data: safeStaff });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/staff/customers
// @desc    Get all registered customer details with bookings stats (Admin, Super Admin, Staff)
router.get('/customers', protect, authorize('admin', 'superadmin', 'staff'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
      
      const Booking = require('../models/Booking');
      const Bill = require('../models/Bill');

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

      res.json({ success: true, count: augmented.length, data: augmented });
    } else {
      const customers = mockStore.getCustomers();
      res.json({ success: true, count: customers.length, data: customers });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/staff/customers/:id or /api/customers/:id
// @desc    Delete a customer account (Admin & Super Admin)
router.delete(['/customers/:id', '/:id'], protect, authorize('admin', 'superadmin'), async (req, res) => {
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

// @route   GET /api/staff/admins
// @desc    Get all hotel administrators (for Super Admin panel)
router.get('/admins', protect, authorize('superadmin'), async (req, res) => {
  try {
    if (getIsConnected()) {
      const admins = await User.find({ role: 'admin' }).populate('hotelId', 'name city code').select('-password');
      res.json({ success: true, count: admins.length, data: admins });
    } else {
      const admins = mockStore.getAdmins();
      res.json({ success: true, count: admins.length, data: admins });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/staff/admins/:id
// @desc    Delete a hotel administrator (Super Admin only)
router.delete('/admins/:id', protect, authorize('superadmin'), async (req, res) => {
  try {
    const adminId = req.params.id;
    let adminName = '';
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(adminId)) {
      const admin = await User.findOne({ _id: adminId, role: 'admin' });
      if (admin) {
        adminName = admin.name;
        await Hotel.updateMany({ adminId: admin._id }, { $unset: { adminId: "" } });
        await User.findByIdAndDelete(admin._id);
        deleted = true;
      }
    }

    const mockAdmin = mockStore.users.find(u => (u._id === adminId || String(u._id) === String(adminId)) && u.role === 'admin');
    if (mockAdmin) {
      adminName = adminName || mockAdmin.name;
      mockStore.hotels.forEach(h => {
        if (h.adminId === adminId || String(h.adminId) === String(adminId)) {
          h.adminId = null;
        }
      });
      mockStore.deleteUser(adminId);
      deleted = true;
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Hotel administrator not found' });
    }

    return res.json({
      success: true,
      message: `Hotel administrator "${adminName || 'Admin'}" deleted successfully!`
    });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/staff
// @desc    Create/Register staff member by Admin
router.post('/', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { name, email, password, phone, department, designation, salary, hotelId, address } = req.body;
    const assignedHotelId = req.user.role === 'admin' ? req.user.hotelId : (hotelId || req.user.hotelId);

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    if (getIsConnected()) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

      const newStaff = await User.create({
        name,
        email,
        password,
        role: 'staff',
        hotelId: assignedHotelId,
        phone: phone || '',
        department: department || 'Front Desk',
        designation: designation || 'Staff Member',
        salary: Number(salary) || 30000,
        address: address || '',
        dutyStatus: 'on_duty'
      });

      res.status(201).json({ success: true, message: 'Staff member added successfully!', data: newStaff });
    } else {
      const exists = mockStore.findUserByEmail(email);
      if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

      const passwordHash = bcrypt.hashSync(password, 10);
      const newStaff = mockStore.addUser({
        name,
        email,
        password: passwordHash,
        role: 'staff',
        hotelId: assignedHotelId,
        phone: phone || '',
        department: department || 'Front Desk',
        designation: designation || 'Staff Member',
        salary: Number(salary) || 30000,
        address: address || '',
        dutyStatus: 'on_duty'
      });

      const { password: _, ...safeStaff } = newStaff;
      res.status(201).json({ success: true, message: 'Staff member added successfully!', data: safeStaff });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/staff/:id
// @desc    Update staff details / salary / duty status
router.put('/:id', protect, authorize('admin', 'superadmin', 'staff'), async (req, res) => {
  try {
    const { name, phone, department, designation, salary, dutyStatus, address } = req.body;

    if (getIsConnected()) {
      const staff = await User.findById(req.params.id);
      if (!staff || staff.role !== 'staff') {
        return res.status(404).json({ success: false, message: 'Staff member not found' });
      }

      if (name) staff.name = name;
      if (phone) staff.phone = phone;
      if (department) staff.department = department;
      if (designation) staff.designation = designation;
      if (salary !== undefined) staff.salary = Number(salary);
      if (dutyStatus) staff.dutyStatus = dutyStatus;
      if (address) staff.address = address;

      await staff.save();
      res.json({ success: true, message: 'Staff details updated!', data: staff });
    } else {
      const updated = mockStore.updateUser(req.params.id, {
        name,
        phone,
        department,
        designation,
        salary: salary ? Number(salary) : undefined,
        dutyStatus,
        address
      });
      if (!updated) return res.status(404).json({ success: false, message: 'Staff member not found' });
      res.json({ success: true, message: 'Staff details updated!', data: updated });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/staff/:id
// @desc    Delete staff member (Admin / Super Admin)
router.delete('/:id', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const staffId = req.params.id;
    let deleted = false;

    if (getIsConnected() && mongoose.Types.ObjectId.isValid(staffId)) {
      const staff = await User.findOneAndDelete({ _id: staffId, role: 'staff' });
      if (staff) deleted = true;
    }

    const mockRemoved = mockStore.deleteUser(staffId);
    if (mockRemoved) deleted = true;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.json({ success: true, message: 'Staff member removed successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
