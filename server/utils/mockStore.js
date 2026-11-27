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
        _id: 'hotel_101',
        name: 'Grand Royal Palace Resort & Spa',
        code: 'GRP-DEL',
        tagline: 'Seven-star Heritage Luxury Experience',
        description: 'Immerse yourself in regal magnificence with world-class dining, private pools, royal suites, and personalized butler hospitality.',
        address: '15 Heritage Boulevard, Diplomatic Enclave',
        city: 'New Delhi',
        state: 'Delhi',
        country: 'India',
        zipCode: '110021',
        starRating: 5,
        contactEmail: 'concierge@grandroyalpalace.com',
        contactPhone: '+91 98112 34567',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'
        ],
        amenities: ['High-speed Wi-Fi', 'Infinity Pool', 'Ayurvedic Spa', '3 Fine Dining Restaurants', '24/7 Room Service', 'Helipad Access', 'Valet Parking', 'Airport Chauffeur'],
        totalRooms: 4,
        monthlyRevenue: 1450000,
        totalRevenue: 18200000,
        bankDetails: {
          accountHolder: 'Grand Royal Palace Hospitality Pvt Ltd',
          accountNumber: '918020038918231',
          bankName: 'HDFC Bank',
          ifscCode: 'HDFC0001234'
        },
        adminId: 'user_admin_1',
        status: 'active',
        createdAt: new Date('2025-01-10')
      },
      {
        _id: 'hotel_102',
        name: 'Ocean Azure Beachfront Resort',
        code: 'OAB-GOA',
        tagline: 'Private White Sands & Horizon Sunsets',
        description: 'Wake up to the sounds of waves. Featuring private sea-facing balconies, watersports, infinity beach club, and fresh coastal seafood.',
        address: 'Calangute Oceanfront Way, Candolim Beach',
        city: 'Goa',
        state: 'Goa',
        country: 'India',
        zipCode: '403515',
        starRating: 5,
        contactEmail: 'stay@oceanazuregoa.com',
        contactPhone: '+91 98221 88765',
        images: [
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'
        ],
        amenities: ['Private Beach Access', 'Beachfront Bar', 'Water Sports', 'Sunset Deck', 'Free Breakfast Buffet', 'High-speed Wi-Fi', 'Outdoor Jacuzzi'],
        totalRooms: 2,
        monthlyRevenue: 1120000,
        totalRevenue: 13900000,
        bankDetails: {
          accountHolder: 'Ocean Azure Resorts LLP',
          accountNumber: '50200029384918',
          bankName: 'ICICI Bank',
          ifscCode: 'ICIC0005521'
        },
        adminId: 'user_admin_2',
        status: 'active',
        createdAt: new Date('2025-02-15')
      },
      {
        _id: 'hotel_103',
        name: 'The Highland Pine Valley Resort',
        code: 'HPV-MAN',
        tagline: 'Serene Himalayan Pine Forest Escape',
        description: 'Nestled between snowcapped peaks and dense cedar forests with warm fireplaces, heated indoor pools, and mountain treks.',
        address: 'Circuit House Road, Old Manali',
        city: 'Manali',
        state: 'Himachal Pradesh',
        country: 'India',
        zipCode: '175131',
        starRating: 4,
        contactEmail: 'retreat@highlandpine.com',
        contactPhone: '+91 98170 44221',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=80'
        ],
        amenities: ['Snow View Balconies', 'Heated Suites', 'Bonfire & BBQ', 'Hot Spring Spa', 'Game Lounge', 'Free Wi-Fi', 'Trekking Guide'],
        totalRooms: 1,
        monthlyRevenue: 780000,
        totalRevenue: 9400000,
        bankDetails: {
          accountHolder: 'Highland Escapes Pvt Ltd',
          accountNumber: '001201509923',
          bankName: 'State Bank of India',
          ifscCode: 'SBIN0002134'
        },
        adminId: 'user_admin_3',
        status: 'active',
        createdAt: new Date('2025-03-01')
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
        _id: 'user_admin_1',
        name: 'Rajesh Sharma (Admin - Grand Royal)',
        email: 'admin@hotel.com',
        password: defaultPasswordHash,
        role: 'admin',
        hotelId: 'hotel_101',
        phone: '+91 98112 00002',
        address: 'Staff Quarters A, Grand Royal Palace, New Delhi',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-02-01')
      },
      {
        _id: 'user_admin_prashant',
        name: 'Prashant Yadav (Hotel Admin)',
        email: 'prashant@hotel.com',
        password: defaultPasswordHash,
        role: 'admin',
        hotelId: 'hotel_101',
        phone: '+91 98990 00000',
        address: 'Executive Suites, Grand Royal Palace',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-02-05')
      },
      {
        _id: 'user_admin_2',
        name: 'Priya Fernandes (Admin - Ocean Azure)',
        email: 'admin.goa@hotel.com',
        password: defaultPasswordHash,
        role: 'admin',
        hotelId: 'hotel_102',
        phone: '+91 98221 00003',
        address: 'Beach Villa 4, Candolim, Goa',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-03-01')
      },
      {
        _id: 'user_admin_3',
        name: 'Vikram Thakur (Admin - Highland)',
        email: 'admin.manali@hotel.com',
        password: defaultPasswordHash,
        role: 'admin',
        hotelId: 'hotel_103',
        phone: '+91 98170 00004',
        address: 'Pine View Lane, Old Manali',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-03-10')
      },
      {
        _id: 'user_staff_1',
        name: 'Sunita Verma (Front Desk Lead)',
        email: 'staff@hotel.com',
        password: defaultPasswordHash,
        role: 'staff',
        hotelId: 'hotel_101',
        phone: '+91 98765 43210',
        department: 'Front Desk & Guest Services',
        designation: 'Senior Front Desk Officer',
        salary: 45000,
        dutyStatus: 'on_duty',
        address: 'Sector 22, Rohini, New Delhi',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-04-01')
      },
      {
        _id: 'user_staff_2',
        name: 'Amit Patel (Head of Housekeeping)',
        email: 'staff.amit@hotel.com',
        password: defaultPasswordHash,
        role: 'staff',
        hotelId: 'hotel_101',
        phone: '+91 98765 43211',
        department: 'Housekeeping',
        designation: 'Supervisor',
        salary: 38000,
        dutyStatus: 'on_duty',
        address: 'Karol Bagh, New Delhi',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-04-10')
      },
      {
        _id: 'user_customer_1',
        name: 'Rohan Mehta (Valued Guest)',
        email: 'customer@hotel.com',
        password: defaultPasswordHash,
        role: 'customer',
        phone: '+91 99887 66554',
        address: 'Bandra West, Mumbai',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date('2024-05-01')
      }
    ];

    this.rooms = [
      {
        _id: 'room_101',
        hotelId: 'hotel_101',
        roomNumber: '101',
        type: 'Presidential Suite',
        pricePerNight: 18500,
        floor: 1,
        capacity: 4,
        bedType: 'Double King',
        sizeSqFt: 850,
        amenities: ['Private Jacuzzi', 'Royal Balcony', '24/7 Butler Service', 'Complimentary Champagne'],
        status: 'available',
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'],
        description: 'Our most lavish master suite overlooking the lush palace gardens with hand-carved mahogany.'
      },
      {
        _id: 'room_102',
        hotelId: 'hotel_101',
        roomNumber: '102',
        type: 'Executive Suite',
        pricePerNight: 12500,
        floor: 1,
        capacity: 3,
        bedType: 'King Bed',
        sizeSqFt: 550,
        amenities: ['City Skyline View', 'Lounge Area', 'Nespresso Coffee Station'],
        status: 'booked',
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'],
        description: 'Designed for corporate executives and discerning travelers seeking quiet elegance.'
      },
      {
        _id: 'room_103',
        hotelId: 'hotel_101',
        roomNumber: '103',
        type: 'Deluxe',
        pricePerNight: 8500,
        floor: 2,
        capacity: 2,
        bedType: 'King Bed',
        sizeSqFt: 420,
        amenities: ['Garden View', 'Soundproof Windows', 'High Speed Wi-Fi'],
        status: 'available',
        images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80'],
        description: 'Bright, airy, and decorated in warm soothing tones with opulent cotton linens.'
      },
      {
        _id: 'room_201',
        hotelId: 'hotel_102',
        roomNumber: '201',
        type: 'Executive Suite',
        pricePerNight: 14000,
        floor: 2,
        capacity: 3,
        bedType: 'King Bed',
        sizeSqFt: 620,
        amenities: ['180° Ocean View', 'Private Plunge Pool', 'Direct Sand Access'],
        status: 'available',
        images: ['https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=80'],
        description: 'Step right out from your deck onto the powdery sand of Candolim beach.'
      }
    ];

    this.bookings = [
      {
        _id: 'bk_1001',
        bookingNumber: 'BK-2026-1001',
        hotelId: 'hotel_101',
        roomId: 'room_102',
        customerId: 'user_customer_1',
        checkInDate: new Date('2026-11-28'),
        checkOutDate: new Date('2026-12-01'),
        totalNights: 3,
        guests: 2,
        guestName: 'Rohan Mehta',
        guestEmail: 'customer@hotel.com',
        guestPhone: '+91 99887 66554',
        specialRequests: 'Late check-in around 8 PM.',
        pricePerNight: 12500,
        totalAmount: 37500,
        status: 'confirmed',
        paymentStatus: 'paid',
        createdAt: new Date('2026-11-20')
      }
    ];

    this.bills = [
      {
        _id: 'bill_1001',
        invoiceNumber: 'INV-2026-1001',
        bookingId: 'bk_1001',
        hotelId: 'hotel_101',
        customerId: 'user_customer_1',
        roomCharges: 37500,
        serviceTax: 1875,
        gst: 4500,
        discount: 2000,
        totalAmount: 41875,
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        transactionId: 'TXN-984210928',
        paidAt: new Date('2026-11-20T14:32:00'),
        createdAt: new Date('2026-11-20T14:32:00')
      }
    ];

    this.salaries = [
      {
        _id: 'sal_1001',
        hotelId: 'hotel_101',
        staffId: 'user_staff_1',
        month: 'November',
        year: 2026,
        baseSalary: 45000,
        bonus: 5000,
        deductions: 1200,
        netSalary: 48800,
        status: 'paid',
        paymentDate: new Date('2026-11-25'),
        paymentMethod: 'Bank Transfer',
        remarks: 'Monthly salary credited',
        createdAt: new Date('2026-11-25')
      }
    ];

    this.feedbacks = [];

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
    return this.users
      .filter(u => u.role === 'customer')
      .map(customer => {
        const { password, ...safeCustomer } = customer;
        const customerBookings = this.bookings.filter(b => b.customerId === customer._id || String(b.customerId) === String(customer._id));
        const customerBills = this.bills.filter(b => b.customerId === customer._id || String(b.customerId) === String(customer._id));
        const totalSpent = customerBills.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
        return {
          ...safeCustomer,
          totalBookings: customerBookings.length,
          totalSpent
        };
      });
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
      const isPastCheckout = now >= checkOut;

      if ((b.status === 'confirmed' || b.status === 'checked_in') && isPastCheckout) {
        // Guest stay is complete -> automatically check out and set room to cleaning
        b.status = 'checked_out';
        if (room.status === 'booked') {
          room.status = 'cleaning';
        }
        changed = true;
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
        (b.status === 'confirmed' || b.status === 'checked_in') &&
        new Date(b.checkOutDate) > now
      );

      return {
        ...room,
        hotelName: hotel ? hotel.name : 'Hotel',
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
    const _id = 'room_' + Date.now();
    const newRoom = {
      _id,
      status: roomData.status || 'available',
      images: roomData.images && roomData.images.length > 0 ? roomData.images : [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
      ],
      amenities: roomData.amenities || ['Wi-Fi', 'AC', 'TV', 'Attached Bath'],
      ...roomData,
      createdAt: new Date()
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
      result = result.filter(b => b.hotelId === filter.hotelId || String(b.hotelId) === String(filter.hotelId));
    }
    if (filter.customerId) {
      result = result.filter(b => b.customerId === filter.customerId || String(b.customerId) === String(filter.customerId));
    }

    return result.map(b => {
      const hotel = this.hotels.find(h => h._id === b.hotelId || String(h._id) === String(b.hotelId));
      const room = this.rooms.find(r => r._id === b.roomId || String(r._id) === String(b.roomId));
      const customer = this.users.find(u => u._id === b.customerId || String(u._id) === String(b.customerId));
      const bill = this.bills.find(bi => bi.bookingId === b._id);
      return {
        ...b,
        hotelName: hotel ? hotel.name : 'Hotel',
        hotelCity: hotel ? hotel.city : '',
        roomNumber: room ? room.roomNumber : 'N/A',
        roomType: room ? room.type : 'Standard',
        customerName: customer ? customer.name : b.guestName,
        customerEmail: customer ? customer.email : b.guestEmail,
        customerPhone: customer ? customer.phone : b.guestPhone,
        invoiceNumber: bill ? bill.invoiceNumber : null
      };
    });
  }

  addBooking(bookingData) {
    const _id = 'bk_' + Date.now();
    const bookingNumber = 'BK-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const newBooking = {
      _id,
      bookingNumber,
      status: 'confirmed',
      paymentStatus: 'paid',
      createdAt: new Date(),
      ...bookingData
    };
    this.bookings.push(newBooking);

    // Update room status
    const roomIdx = this.rooms.findIndex(r => r._id === bookingData.roomId || String(r._id) === String(bookingData.roomId));
    if (roomIdx !== -1) {
      this.rooms[roomIdx].status = 'booked';
    }

    // Generate Bill
    const invoiceNumber = 'INV-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const roomCharges = Number(bookingData.totalAmount) || 5000;
    const gst = Math.round(roomCharges * 0.12);
    const serviceTax = Math.round(roomCharges * 0.05);
    const discount = 500;
    const finalTotal = roomCharges + gst + serviceTax - discount;

    const newBill = {
      _id: 'bill_' + Date.now(),
      invoiceNumber,
      bookingId: _id,
      hotelId: bookingData.hotelId,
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
    this.bills.push(newBill);

    // Update hotel revenue
    const hotelIdx = this.hotels.findIndex(h => h._id === bookingData.hotelId || String(h._id) === String(bookingData.hotelId));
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
      const removed = this.bookings.splice(idx, 1);
      this.saveToDisk();
      return removed[0];
    }
    return null;
  }

  // --- Bills ---
  getBills(filter = {}) {
    let result = [...this.bills];
    if (filter.hotelId) {
      result = result.filter(b => b.hotelId === filter.hotelId || String(b.hotelId) === String(filter.hotelId));
    }
    if (filter.customerId) {
      result = result.filter(b => b.customerId === filter.customerId || String(b.customerId) === String(filter.customerId));
    }

    return result.map(bill => {
      const hotel = this.hotels.find(h => h._id === bill.hotelId || String(h._id) === String(bill.hotelId));
      const customer = this.users.find(u => u._id === bill.customerId || String(u._id) === String(bill.customerId));
      const booking = this.bookings.find(b => b._id === bill.bookingId);
      const room = booking ? this.rooms.find(r => r._id === booking.roomId) : null;
      return {
        ...bill,
        hotelName: hotel ? hotel.name : 'Hotel',
        hotelAddress: hotel ? `${hotel.address}, ${hotel.city}` : '',
        hotelEmail: hotel ? hotel.contactEmail : '',
        hotelPhone: hotel ? hotel.contactPhone : '',
        customerName: customer ? customer.name : 'Valued Guest',
        customerEmail: customer ? customer.email : '',
        customerPhone: customer ? customer.phone : '',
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
