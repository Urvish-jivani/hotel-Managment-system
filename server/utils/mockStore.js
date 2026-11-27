// Persistent document store for resilient database operations
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

class PersistentStore {
  constructor() {
    this.dataDir = path.join(__dirname, '..', 'data');
    this.filePath = path.join(this.dataDir, 'store.json');

    // Ensure data directory exists
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        this.hotels = parsed.hotels || [];
        this.users = parsed.users || [];
        this.rooms = parsed.rooms || [];
        this.bookings = parsed.bookings || [];
        this.bills = parsed.bills || [];
        this.salaries = parsed.salaries || [];
        this.feedbacks = parsed.feedbacks || [];
        console.log(`📁 Persistent database loaded: ${this.users.length} users, ${this.hotels.length} hotels, ${this.rooms.length} rooms`);
      } catch (err) {
        console.error('Error reading persistent store, reinitializing:', err);
        this.initDefaultData();
      }
    } else {
      this.initDefaultData();
    }
  }

  saveToDisk() {
    try {
      const data = {
        hotels: this.hotels,
        users: this.users,
        rooms: this.rooms,
        bookings: this.bookings,
        bills: this.bills,
        salaries: this.salaries,
        feedbacks: this.feedbacks
      };
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to write to persistent database:', err);
    }
  }

  initDefaultData() {
    const defaultPasswordHash = bcrypt.hashSync('admin123', 10);

    this.hotels = [
      {
        _id: 'hotel_1795798474423',
        monthlyRevenue: 1258170,
        totalRevenue: 7258170,
        totalRooms: 1,
        status: 'active',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
        ],
        amenities: ['Free WiFi', 'Swimming Pool', 'Room Service', 'Air Conditioning'],
        name: 'Royal dine',
        code: 'H-205',
        city: 'surat',
        address: 'dumas surat',
        starRating: 5,
        contactEmail: 'royaldine@gmail.com',
        contactPhone: '9988776644',
        description: 'Luxury destination in Surat with authentic hospitality, dining, and suites.',
        createdAt: new Date('2026-11-27T16:54:34.423Z'),
        adminId: 'user_1795798474506'
      }
    ];

    this.users = [
      {
        _id: 'user_superadmin',
        name: 'Mr. Mehta (Super Admin)',
        email: 'superadmin@hotel.com',
        password: defaultPasswordHash,
        role: 'superadmin',
        phone: '+91 99999 00001',
        address: 'HQ Headquarters, Executive Tower, Mumbai',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-01-01')
      },
      {
        _id: 'user_1795798474506',
        name: 'meet patel',
        email: 'meetpatel@gmail.com',
        password: defaultPasswordHash,
        role: 'admin',
        hotelId: 'hotel_1795798474423',
        phone: '9988776644',
        department: 'Hotel Administration',
        designation: 'General Manager',
        salary: 0,
        address: 'dumas surat',
        dutyStatus: 'on_duty',
        createdAt: new Date('2026-11-27T16:54:34.506Z')
      },
      {
        _id: 'user_1795803033930',
        name: 'prit shah',
        email: 'pritshah@gmail.com',
        password: defaultPasswordHash,
        role: 'staff',
        hotelId: 'hotel_1795798474423',
        phone: '88997766',
        department: 'Front Desk',
        designation: 'Front Desk Officer',
        salary: 35000,
        address: 'surat',
        dutyStatus: 'on_duty',
        createdAt: new Date('2026-11-27T18:10:33.930Z')
      },
      {
        _id: 'user_1795798348954',
        name: 'urvish jivani9988776655',
        email: 'urvish@gmail.com',
        password: defaultPasswordHash,
        role: 'customer',
        hotelId: null,
        phone: '9988776655',
        address: 'surat',
        dutyStatus: 'on_duty',
        createdAt: new Date('2026-11-27T16:52:28.954Z')
      }
    ];

    this.rooms = [
      {
        _id: 'room_1795798713729',
        hotelId: 'hotel_1795798474423',
        roomNumber: '101',
        type: 'Deluxe',
        pricePerNight: 8500,
        floor: 1,
        capacity: 2,
        bedType: 'King Bed',
        sizeSqFt: 450,
        amenities: ['Free WiFi', 'Room Service', 'Air Conditioning', 'Garden View'],
        status: 'available',
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'],
        description: 'Lavish contemporary room equipped with ultra-comfort bed and garden view.',
        createdAt: new Date('2026-11-27T16:58:33.729Z')
      }
    ];

    this.bookings = [];

    this.bills = [
      {
        _id: 'bill_1795798745935',
        invoiceNumber: 'INV-2026-3029',
        bookingId: 'bk_1795798745935',
        hotelId: 'hotel_1795798474423',
        customerId: 'user_1795798348954',
        roomCharges: 17000,
        gst: 2040,
        serviceTax: 850,
        discount: 500,
        totalAmount: 19390,
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        transactionId: 'TXN-235382732',
        paidAt: new Date('2026-11-27T16:59:05.935Z'),
        createdAt: new Date('2026-11-27T16:59:05.935Z')
      }
    ];

    this.salaries = [
      {
        _id: 'sal_1795799095694',
        baseSalary: 35000,
        bonus: 2000,
        deductions: 500,
        netSalary: 36500,
        status: 'paid',
        paymentDate: new Date('2026-11-27T17:04:55.694Z'),
        paymentMethod: 'Bank Transfer',
        remarks: 'Monthly salary credited on time',
        hotelId: 'hotel_1795798474423',
        staffId: 'user_1795803033930',
        month: 'November',
        year: 2026,
        createdAt: new Date('2026-11-27T17:04:55.694Z')
      }
    ];

    this.feedbacks = [
      {
        _id: 'fb_1795802251381',
        rating: 5,
        cleanlinessRating: 5,
        staffRating: 5,
        category: 'Staff Service',
        reply: '',
        hotelId: 'hotel_1795798474423',
        customerId: 'user_1795798348954',
        bookingId: null,
        staffId: 'user_1795803033930',
        comment: 'very good staff',
        createdAt: new Date('2026-11-27T17:57:31.381Z')
      }
    ];

    this.saveToDisk();
  }

  // --- Users ---
  findUserByEmail(email) {
    if (!email) return null;
    const clean = String(email).trim().toLowerCase();
    return this.users.find(u => (u.email || '').trim().toLowerCase() === clean);
  }

  findUserByIdentifier(identifier) {
    if (!identifier) return null;
    const clean = String(identifier).trim().toLowerCase();

    // 1. Direct email match
    let found = this.users.find(u => (u.email || '').trim().toLowerCase() === clean);
    if (found) return found;

    // 2. Exact name match (case-insensitive)
    found = this.users.find(u => (u.name || '').trim().toLowerCase() === clean);
    if (found) return found;

    // 3. Name stripped of parenthetical suffixes, e.g. "Prashant Yadav" matching "Prashant Yadav (Hotel Admin)"
    found = this.users.find(u => {
      const stripped = (u.name || '').replace(/\s*\(.*?\)\s*/g, '').trim().toLowerCase();
      return stripped === clean;
    });
    if (found) return found;

    // 4. Exact ID match
    found = this.users.find(u => String(u._id || '').trim().toLowerCase() === clean);
    if (found) return found;

    // 5. Name includes identifier substring
    found = this.users.find(u => (u.name || '').toLowerCase().includes(clean));
    return found || null;
  }

  findUserById(id) {
    const user = this.users.find(u => u._id === id || String(u._id) === String(id));
    if (user) {
      const { password, ...safeUser } = user;
      return safeUser;
    }
    return null;
  }

  addUser(userData) {
    const _id = 'user_' + Date.now();
    const newUser = {
      _id,
      ...userData,
      name: userData.name ? String(userData.name).trim() : '',
      email: userData.email ? String(userData.email).trim().toLowerCase() : '',
      createdAt: new Date()
    };
    this.users.push(newUser);
    this.saveToDisk();
    return newUser;
  }

  updateUser(id, updateData) {
    const idx = this.users.findIndex(u => u._id === id || String(u._id) === String(id));
    if (idx !== -1) {
      this.users[idx] = { ...this.users[idx], ...updateData };
      this.saveToDisk();
      return this.users[idx];
    }
    return null;
  }

  deleteUser(id) {
    const idx = this.users.findIndex(u => u._id === id || String(u._id) === String(id));
    if (idx !== -1) {
      const removed = this.users.splice(idx, 1);
      this.saveToDisk();
      return removed[0];
    }
    return null;
  }

  getAdmins() {
    return this.users
      .filter(u => u.role === 'admin')
      .map(admin => {
        const hotel = this.hotels.find(h => h._id === admin.hotelId || String(h._id) === String(admin.hotelId));
        const { password, ...safeAdmin } = admin;
        return {
          ...safeAdmin,
          hotelName: hotel ? hotel.name : 'Unassigned Hotel',
          hotelCity: hotel ? hotel.city : '',
          hotelCode: hotel ? hotel.code : ''
        };
      });
  }

  getCustomers() {
    const customerMap = new Map();

    // 1. Add all registered customers from this.users
    this.users
      .filter(u => u.role === 'customer')
      .forEach(u => {
        const { password, ...safeUser } = u;
        const idKey = String(u._id);
        const emailKey = u.email ? u.email.toLowerCase().trim() : '';
        customerMap.set(idKey, {
          ...safeUser,
          totalBookings: 0,
          totalSpent: 0
        });
        if (emailKey) {
          customerMap.set(emailKey, idKey);
        }
      });

    // 2. Discover guest bookers or update booking counts / spend
    this.bookings.forEach(b => {
      let custObj = null;
      const cId = b.customerId ? String(b.customerId) : null;
      const email = b.guestEmail ? b.guestEmail.toLowerCase().trim() : '';

      if (cId && customerMap.has(cId) && typeof customerMap.get(cId) === 'object') {
        custObj = customerMap.get(cId);
      } else if (email && customerMap.has(email)) {
        const mappedId = customerMap.get(email);
        if (typeof mappedId === 'string' && customerMap.has(mappedId)) {
          custObj = customerMap.get(mappedId);
        }
      }

      if (!custObj) {
        // Create customer entry for guest booker
        const newCustId = cId || ('cust_' + (email ? email.replace(/[^a-zA-Z0-9]/g, '_') : Date.now()));
        custObj = {
          _id: newCustId,
          name: b.guestName || 'Valued Guest',
          email: b.guestEmail || '',
          phone: b.guestPhone || '',
          role: 'customer',
          address: '',
          dutyStatus: 'on_duty',
          createdAt: b.createdAt || new Date(),
          totalBookings: 0,
          totalSpent: 0
        };
        customerMap.set(newCustId, custObj);
        if (email) customerMap.set(email, newCustId);
      }

      custObj.totalBookings = (custObj.totalBookings || 0) + 1;
      const bill = this.bills.find(bi => bi.bookingId === b._id || String(bi.bookingId) === String(b._id));
      const amount = bill ? Number(bill.totalAmount) : (Number(b.totalAmount) || 0);
      custObj.totalSpent = (custObj.totalSpent || 0) + (amount || 0);
    });

    // Extract unique customer objects
    const result = [];
    const seen = new Set();
    for (const val of customerMap.values()) {
      if (typeof val === 'object' && val !== null && !seen.has(String(val._id))) {
        seen.add(String(val._id));
        result.push(val);
      }
    }
    return result;
  }

  deleteCustomer(id) {
    const sId = String(id);
    const initialUsersLen = this.users.length;
    this.users = this.users.filter(u => String(u._id) !== sId && (u.email ? u.email.toLowerCase() !== sId.toLowerCase() : true));
    
    // Also remove bookings belonging to this customer
    const bookingsToRemove = this.bookings.filter(b => 
      String(b.customerId) === sId || 
      (b.guestEmail && b.guestEmail.toLowerCase() === sId.toLowerCase())
    );
    bookingsToRemove.forEach(b => {
      this.deleteBooking(b._id);
    });

    this.saveToDisk();
    return this.users.length < initialUsersLen || bookingsToRemove.length > 0;
  }

  // --- Hotels ---
  getHotels() {
    return this.hotels.map(h => {
      const admin = this.users.find(u => u._id === h.adminId || u.hotelId === h._id);
      const roomCount = this.rooms.filter(r => r.hotelId === h._id || String(r.hotelId) === String(h._id)).length;
      return {
        ...h,
        totalRooms: roomCount,
        adminName: admin ? admin.name : 'Unassigned'
      };
    });
  }

  getHotelById(id) {
    const hotel = this.hotels.find(h => h._id === id || String(h._id) === String(id));
    if (!hotel) return null;
    const admin = this.users.find(u => u._id === hotel.adminId || u.hotelId === hotel._id);
    const roomCount = this.rooms.filter(r => r.hotelId === hotel._id || String(r.hotelId) === String(hotel._id)).length;
    return {
      ...hotel,
      totalRooms: roomCount,
      adminName: admin ? admin.name : 'Unassigned'
    };
  }

  addHotel(hotelData) {
    const _id = 'hotel_' + Date.now();
    const newHotel = {
      _id,
      monthlyRevenue: Number(hotelData.monthlyRevenue) || 0,
      totalRevenue: Number(hotelData.totalRevenue) || Number(hotelData.monthlyRevenue) * 6 || 0,
      totalRooms: 0,
      status: 'active',
      images: hotelData.images && hotelData.images.length > 0 ? hotelData.images : [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: hotelData.amenities || ['Free WiFi', 'Swimming Pool', 'Room Service', 'Air Conditioning'],
      ...hotelData,
      createdAt: new Date()
    };
    this.hotels.push(newHotel);
    this.saveToDisk();
    return newHotel;
  }

  updateHotel(id, updateData) {
    const idx = this.hotels.findIndex(h => h._id === id || String(h._id) === String(id));
    if (idx !== -1) {
      this.hotels[idx] = { ...this.hotels[idx], ...updateData };
      this.saveToDisk();
      return this.hotels[idx];
    }
    return null;
  }

  deleteHotel(id) {
    const idx = this.hotels.findIndex(h => h._id === id || String(h._id) === String(id));
    if (idx !== -1) {
      const removed = this.hotels.splice(idx, 1);
      this.rooms = this.rooms.filter(r => r.hotelId !== id);
      this.saveToDisk();
      return removed[0];
    }
    return null;
  }

  // --- Room Booking & Status Sync ---
  syncRoomStatuses() {
    const now = new Date();
    let changed = false;

    this.bookings.forEach(b => {
      const room = this.rooms.find(r => r._id === b.roomId || String(r._id) === String(b.roomId));
      if (!room) return;

      const checkOut = new Date(b.checkOutDate);
      checkOut.setHours(23, 59, 59, 999);
      const isPastCheckout = now > checkOut;

      if ((b.status === 'confirmed' || b.status === 'checked_in') && isPastCheckout) {
        // Guest stay is complete -> automatically check out and set room to cleaning
        b.status = 'checked_out';
        if (room.status === 'booked') {
          room.status = 'cleaning';
          changed = true;
        }
      } else if ((b.status === 'confirmed' || b.status === 'checked_in') && !isPastCheckout) {
        // Guest stay is active -> room MUST be booked and occupied
        if (room.status !== 'booked') {
          room.status = 'booked';
          changed = true;
        }
      }
    });

    if (changed) {
      this.saveToDisk();
    }
  }

  // --- Rooms ---
  getRooms(hotelId) {
    this.syncRoomStatuses();
    const now = new Date();

    let result = this.rooms;
    if (hotelId) {
      result = result.filter(r => r.hotelId === hotelId || String(r.hotelId) === String(hotelId));
    }
    return result.map(room => {
      const hotel = this.hotels.find(h => h._id === room.hotelId || String(h._id) === String(room.hotelId));
      const activeBooking = this.bookings.find(b => 
        (b.roomId === room._id || String(b.roomId) === String(room._id)) &&
        (b.status === 'confirmed' || b.status === 'checked_in')
      );

      // Status is booked if there is an active reservation, otherwise respect room status
      const effectiveStatus = (room.status === 'booked' || activeBooking) ? 'booked' : (room.status || 'available');

      return {
        ...room,
        status: effectiveStatus,
        hotelName: hotel ? hotel.name : 'Royal dine',
        activeBooking: activeBooking ? {
          bookingNumber: activeBooking.bookingNumber,
          guestName: activeBooking.guestName,
          checkInDate: activeBooking.checkInDate,
          checkOutDate: activeBooking.checkOutDate,
          totalNights: activeBooking.totalNights
        } : null
      };
    });
  }

  getRoomById(id) {
    return this.rooms.find(r => r._id === id || String(r._id) === String(id));
  }

  addRoom(roomData) {
    const _id = roomData._id ? String(roomData._id) : ('room_' + Date.now());
    const newRoom = {
      _id,
      status: roomData.status || 'available',
      images: roomData.images && roomData.images.length > 0 ? roomData.images : [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
      ],
      amenities: roomData.amenities || ['Wi-Fi', 'AC', 'TV', 'Attached Bath'],
      ...roomData,
      createdAt: roomData.createdAt || new Date()
    };
    this.rooms.push(newRoom);
    this.saveToDisk();
    return newRoom;
  }

  updateRoom(id, updateData) {
    const idx = this.rooms.findIndex(r => r._id === id || String(r._id) === String(id));
    if (idx !== -1) {
      this.rooms[idx] = { ...this.rooms[idx], ...updateData };
      this.saveToDisk();
      return this.rooms[idx];
    }
    return null;
  }

  deleteRoom(id) {
    const idx = this.rooms.findIndex(r => r._id === id || String(r._id) === String(id));
    if (idx !== -1) {
      const removed = this.rooms.splice(idx, 1);
      this.saveToDisk();
      return removed[0];
    }
    return null;
  }

  // --- Bookings ---
  getBookings(filter = {}) {
    let result = [...this.bookings];
    if (filter.hotelId) {
      result = result.filter(b => {
        if (!b.hotelId) return true;
        const bHotel = typeof b.hotelId === 'object' && b.hotelId !== null ? (b.hotelId._id || b.hotelId.id) : b.hotelId;
        return String(bHotel) === String(filter.hotelId);
      });
    }
    if (filter.customerId) {
      result = result.filter(b => b.customerId === filter.customerId || String(b.customerId) === String(filter.customerId));
    }

    return result.map(b => {
      const hotel = this.hotels.find(h => h._id === b.hotelId || String(h._id) === String(b.hotelId));
      const room = this.rooms.find(r => r._id === b.roomId || String(r._id) === String(b.roomId));
      const customer = this.users.find(u => u._id === b.customerId || String(u._id) === String(b.customerId));
      const bill = this.bills.find(bi => bi.bookingId === b._id || String(bi.bookingId) === String(b._id));
      return {
        ...b,
        hotelName: hotel ? hotel.name : 'Royal dine',
        hotelCity: hotel ? hotel.city : 'Surat',
        roomNumber: room ? room.roomNumber : 'N/A',
        roomType: room ? room.type : 'Deluxe',
        customerName: b.guestName || (customer ? customer.name : 'Valued Guest'),
        customerEmail: b.guestEmail || (customer ? customer.email : ''),
        customerPhone: b.guestPhone || (customer ? customer.phone : ''),
        invoiceNumber: bill ? bill.invoiceNumber : null
      };
    });
  }

  addBooking(bookingData) {
    const _id = bookingData._id ? String(bookingData._id) : ('bk_' + Date.now());
    const bookingNumber = bookingData.bookingNumber || ('BK-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000));
    const assignedHotelId = bookingData.hotelId || (this.hotels[0]?._id) || 'hotel_1795798474423';
    
    // Auto-register/sync customer into this.users if email provided
    if (bookingData.guestEmail) {
      const cleanEmail = bookingData.guestEmail.trim().toLowerCase();
      const existingCust = this.users.find(u => u.email && u.email.toLowerCase() === cleanEmail);
      if (!existingCust) {
        this.users.push({
          _id: bookingData.customerId || ('user_' + Date.now()),
          name: bookingData.guestName || 'Guest Customer',
          email: cleanEmail,
          password: '$2a$10$GUqe6Fdgjgkm1Alk3zpYFuWG61f99PdCWGK.GdU1.qH/rgbWSWYfu',
          role: 'customer',
          hotelId: null,
          phone: bookingData.guestPhone || '',
          address: '',
          dutyStatus: 'on_duty',
          createdAt: new Date()
        });
      }
    }

    const newBooking = {
      ...bookingData,
      _id,
      hotelId: assignedHotelId,
      bookingNumber,
      status: bookingData.status || 'confirmed',
      paymentStatus: bookingData.paymentStatus || 'paid',
      createdAt: bookingData.createdAt || new Date()
    };
    const existingBkIdx = this.bookings.findIndex(b => b._id === _id || String(b._id) === String(_id));
    if (existingBkIdx >= 0) {
      this.bookings[existingBkIdx] = newBooking;
    } else {
      this.bookings.push(newBooking);
    }

    // Update room status
    const roomIdx = this.rooms.findIndex(r => r._id === bookingData.roomId || String(r._id) === String(bookingData.roomId));
    if (roomIdx !== -1) {
      this.rooms[roomIdx].status = 'booked';
    }

    // Generate Bill (Deterministic, exactly ONE bill per booking)
    const invoiceNumber = bookingData.invoiceNumber || ('INV-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000));
    const billId = bookingData.billId ? String(bookingData.billId) : ('bill_' + Date.now());
    const roomCharges = Number(bookingData.totalAmount) || 5000;
    const gst = Math.round(roomCharges * 0.12);
    const serviceTax = Math.round(roomCharges * 0.05);
    const discount = 500;
    const finalTotal = roomCharges + gst + serviceTax - discount;

    const newBill = {
      _id: billId,
      invoiceNumber,
      bookingId: _id,
      hotelId: assignedHotelId,
      customerId: bookingData.customerId,
      roomCharges,
      gst,
      serviceTax,
      discount,
      totalAmount: finalTotal,
      paymentMethod: bookingData.paymentMethod || 'Credit Card',
      paymentStatus: 'paid',
      transactionId: 'TXN-' + Math.floor(100000000 + Math.random() * 900000000),
      paidAt: new Date(),
      createdAt: new Date()
    };
    // Ensure only ONE bill per booking is ever stored
    const existingBillIdx = this.bills.findIndex(bi => bi.bookingId === _id || String(bi.bookingId) === String(_id));
    if (existingBillIdx === -1) {
      this.bills.push(newBill);
    } else {
      this.bills[existingBillIdx] = newBill;
    }

    // Update hotel revenue
    const hotelIdx = this.hotels.findIndex(h => h._id === assignedHotelId || String(h._id) === String(assignedHotelId));
    if (hotelIdx !== -1) {
      this.hotels[hotelIdx].monthlyRevenue = (this.hotels[hotelIdx].monthlyRevenue || 0) + finalTotal;
      this.hotels[hotelIdx].totalRevenue = (this.hotels[hotelIdx].totalRevenue || 0) + finalTotal;
    }

    this.saveToDisk();
    return { booking: newBooking, bill: newBill };
  }

  updateBooking(id, updateData) {
    const idx = this.bookings.findIndex(b => b._id === id || String(b._id) === String(id));
    if (idx !== -1) {
      this.bookings[idx] = { ...this.bookings[idx], ...updateData };
      const room = this.rooms.find(r => r._id === this.bookings[idx].roomId || String(r._id) === String(this.bookings[idx].roomId));
      if (room) {
        if (updateData.status === 'checked_out') {
          // Checkout complete -> Room requires housekeeping/cleaning before becoming available
          room.status = 'cleaning';
        } else if (updateData.status === 'cancelled') {
          room.status = 'available';
        }
      }
      this.saveToDisk();
      return this.bookings[idx];
    }
    return null;
  }

  deleteBooking(id) {
    const idx = this.bookings.findIndex(b => b._id === id || String(b._id) === String(id));
    if (idx !== -1) {
      const removed = this.bookings.splice(idx, 1)[0];
      const room = this.rooms.find(r => r._id === removed.roomId || String(r._id) === String(removed.roomId));
      if (room && room.status === 'booked') {
        room.status = 'available';
      }
      // Also delete the associated bill
      this.bills = this.bills.filter(bi => bi.bookingId !== removed._id && String(bi.bookingId) !== String(removed._id));
      this.saveToDisk();
      return removed;
    }
    return null;
  }

  // --- Bills ---
  getBills(filter = {}) {
    // Return only valid bills and deduplicate by bookingId
    const seenBookingIds = new Set();
    let result = [];
    for (const bill of this.bills) {
      const bId = String(bill.bookingId);
      const bookingExists = this.bookings.some(b => String(b._id) === bId);
      if (!bookingExists) continue;
      if (!seenBookingIds.has(bId)) {
        seenBookingIds.add(bId);
        result.push(bill);
      }
    }

    if (filter.hotelId) {
      result = result.filter(b => {
        if (!b.hotelId) return true;
        const bHotel = typeof b.hotelId === 'object' && b.hotelId !== null ? (b.hotelId._id || b.hotelId.id) : b.hotelId;
        return String(bHotel) === String(filter.hotelId);
      });
    }
    if (filter.customerId) {
      result = result.filter(b => b.customerId === filter.customerId || String(b.customerId) === String(filter.customerId));
    }

    return result.map(bill => {
      const hotel = this.hotels.find(h => h._id === bill.hotelId || String(h._id) === String(bill.hotelId));
      const customer = this.users.find(u => u._id === bill.customerId || String(u._id) === String(bill.customerId));
      const booking = this.bookings.find(b => b._id === bill.bookingId || String(b._id) === String(bill.bookingId));
      const room = booking ? this.rooms.find(r => r._id === booking.roomId || String(r._id) === String(booking.roomId)) : null;
      return {
        ...bill,
        hotelName: hotel ? hotel.name : 'Royal dine',
        hotelAddress: hotel ? `${hotel.address}, ${hotel.city}` : 'Dumas, Surat, Gujarat, India',
        hotelEmail: hotel ? hotel.contactEmail : 'royaldine@gmail.com',
        hotelPhone: hotel ? hotel.contactPhone : '+91 9988776644',
        customerName: (booking && booking.guestName) || (customer ? customer.name : 'Valued Guest'),
        customerEmail: (booking && booking.guestEmail) || (customer ? customer.email : ''),
        customerPhone: (booking && booking.guestPhone) || (customer ? customer.phone : ''),
        roomNumber: room ? room.roomNumber : '',
        roomType: room ? room.type : '',
        checkInDate: booking ? booking.checkInDate : null,
        checkOutDate: booking ? booking.checkOutDate : null,
        totalNights: booking ? booking.totalNights : 1
      };
    });
  }

  deleteBill(id) {
    const initialLen = this.bills.length;
    this.bills = this.bills.filter(b => b._id !== id && String(b._id) !== String(id) && b.invoiceNumber !== id);
    this.saveToDisk();
    return this.bills.length < initialLen;
  }

  // --- Salaries ---
  getSalaries(filter = {}) {
    let result = [...this.salaries];
    if (filter.hotelId) {
      result = result.filter(s => s.hotelId === filter.hotelId || String(s.hotelId) === String(filter.hotelId));
    }
    if (filter.staffId) {
      result = result.filter(s => s.staffId === filter.staffId || String(s.staffId) === String(filter.staffId));
    }

    return result.map(sal => {
      const staff = this.users.find(u => u._id === sal.staffId || String(u._id) === String(sal.staffId));
      const hotel = this.hotels.find(h => h._id === sal.hotelId || String(h._id) === String(sal.hotelId));
      return {
        ...sal,
        staffName: staff ? staff.name : 'Staff Member',
        staffEmail: staff ? staff.email : '',
        staffPhone: staff ? staff.phone : '',
        department: staff ? staff.department : 'General',
        designation: staff ? staff.designation : '',
        hotelName: hotel ? hotel.name : 'Hotel'
      };
    });
  }

  addSalary(salaryData) {
    const staffId = salaryData.staffId;
    const base = Number(salaryData.baseSalary) || 25000;
    const bonus = Number(salaryData.bonus) || 0;
    const deductions = Number(salaryData.deductions) || 0;
    const netSalary = base + bonus - deductions;

    // Enforce 15-day salary payment restriction
    const recentSalary = this.salaries
      .filter(s => (s.staffId === staffId || String(s.staffId) === String(staffId) || s.staffId?._id === staffId) && (s.status === 'paid' || !s.status))
      .sort((a, b) => new Date(b.paymentDate || b.createdAt).getTime() - new Date(a.paymentDate || a.createdAt).getTime())[0];

    if (recentSalary) {
      const lastDate = new Date(recentSalary.paymentDate || recentSalary.createdAt);
      const diffMs = Date.now() - lastDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      if (diffDays < 15) {
        const daysRemaining = Math.max(1, Math.ceil(15 - diffDays));
        const err = new Error(`Salary for this staff member was already disbursed on ${lastDate.toLocaleDateString()}. Next salary payment can only be made after 15 days (${daysRemaining} day${daysRemaining > 1 ? 's' : ''} remaining).`);
        err.statusCode = 400;
        throw err;
      }
    }

    const _id = 'sal_' + Date.now();
    const newSalary = {
      _id,
      baseSalary: base,
      bonus,
      deductions,
      netSalary,
      status: salaryData.status || 'paid',
      paymentDate: salaryData.paymentDate || new Date(),
      paymentMethod: salaryData.paymentMethod || 'Bank Transfer',
      remarks: salaryData.remarks || 'Monthly regular payout',
      ...salaryData,
      createdAt: new Date()
    };
    this.salaries.push(newSalary);
    this.saveToDisk();
    return newSalary;
  }

  // --- Feedback ---
  getFeedbacks(filter = {}) {
    let result = [...this.feedbacks];
    if (filter.hotelId) {
      result = result.filter(f => f.hotelId === filter.hotelId || String(f.hotelId) === String(filter.hotelId));
    }
    if (filter.staffId) {
      result = result.filter(f => f.staffId === filter.staffId || String(f.staffId) === String(filter.staffId));
    }
    if (filter.customerId) {
      result = result.filter(f => f.customerId === filter.customerId || String(f.customerId) === String(filter.customerId));
    }

    return result.map(fb => {
      const customer = this.users.find(u => u._id === fb.customerId || String(u._id) === String(fb.customerId));
      const staff = this.users.find(u => u._id === fb.staffId || String(u._id) === String(fb.staffId));
      const hotel = this.hotels.find(h => h._id === fb.hotelId || String(h._id) === String(fb.hotelId));
      return {
        ...fb,
        customerName: customer ? customer.name : 'Anonymous Guest',
        customerAvatar: customer ? customer.avatar : '',
        staffName: staff ? staff.name : 'Hotel Staff',
        hotelName: hotel ? hotel.name : 'Hotel'
      };
    });
  }

  addFeedback(feedbackData) {
    const _id = 'fb_' + Date.now();
    const newFeedback = {
      _id,
      rating: Number(feedbackData.rating) || 5,
      cleanlinessRating: Number(feedbackData.cleanlinessRating) || 5,
      staffRating: Number(feedbackData.staffRating) || 5,
      category: feedbackData.category || 'General Stay',
      reply: '',
      ...feedbackData,
      createdAt: new Date().toISOString()
    };
    this.feedbacks.unshift(newFeedback);
    this.saveToDisk();
    return newFeedback;
  }

  deleteFeedback(id) {
    const initialLen = this.feedbacks.length;
    this.feedbacks = this.feedbacks.filter(f => f._id !== id && String(f._id) !== String(id));
    this.saveToDisk();
    return this.feedbacks.length < initialLen;
  }
}

module.exports = new PersistentStore();
