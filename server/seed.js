require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const Bill = require('./models/Bill');
const Salary = require('./models/Salary');
const Feedback = require('./models/Feedback');

const seedDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hotel_management';
    console.log(`Connecting to MongoDB at: ${connStr}`);
    await mongoose.connect(connStr);
    console.log('✅ Connected to MongoDB. Clearing existing collections...');

    await Promise.all([
      User.deleteMany({}),
      Hotel.deleteMany({}),
      Room.deleteMany({}),
      Booking.deleteMany({}),
      Bill.deleteMany({}),
      Salary.deleteMany({}),
      Feedback.deleteMany({})
    ]);

    console.log('Inserting Hotels...');
    const hotels = await Hotel.insertMany([
      {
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
        totalRooms: 12,
        monthlyRevenue: 1450000,
        totalRevenue: 18200000,
        bankDetails: {
          accountHolder: 'Grand Royal Palace Hospitality Pvt Ltd',
          accountNumber: '918020038918231',
          bankName: 'HDFC Bank',
          ifscCode: 'HDFC0001234'
        },
        status: 'active'
      },
      {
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
        totalRooms: 10,
        monthlyRevenue: 1120000,
        totalRevenue: 13900000,
        bankDetails: {
          accountHolder: 'Ocean Azure Resorts LLP',
          accountNumber: '50200029384918',
          bankName: 'ICICI Bank',
          ifscCode: 'ICIC0005521'
        },
        status: 'active'
      },
      {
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
        totalRooms: 8,
        monthlyRevenue: 780000,
        totalRevenue: 9400000,
        bankDetails: {
          accountHolder: 'Highland Escapes Pvt Ltd',
          accountNumber: '001201509923',
          bankName: 'State Bank of India',
          ifscCode: 'SBIN0002134'
        },
        status: 'active'
      }
    ]);

    const hotel1 = hotels[0];
    const hotel2 = hotels[1];
    const hotel3 = hotels[2];

    console.log('Inserting Users with 4 Panels Roles...');
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('admin123', salt);

    const superAdmin = await User.create({
      name: 'Alexander Sterling (Super Admin)',
      email: 'superadmin@hotel.com',
      password,
      role: 'superadmin',
      phone: '+91 99999 00001',
      address: 'HQ Executive Tower, Mumbai'
    });

    const admin1 = await User.create({
      name: 'Rajesh Sharma (Admin - Grand Royal)',
      email: 'admin@hotel.com',
      password,
      role: 'admin',
      hotelId: hotel1._id,
      phone: '+91 98112 00002',
      address: 'Staff Quarters A, Grand Royal Palace'
    });

    const admin2 = await User.create({
      name: 'Priya Fernandes (Admin - Ocean Azure)',
      email: 'admin.goa@hotel.com',
      password,
      role: 'admin',
      hotelId: hotel2._id,
      phone: '+91 98221 00003',
      address: 'Beach Villa 4, Candolim, Goa'
    });

    const admin3 = await User.create({
      name: 'Vikram Thakur (Admin - Highland)',
      email: 'admin.manali@hotel.com',
      password,
      role: 'admin',
      hotelId: hotel3._id,
      phone: '+91 98170 00004',
      address: 'Pine View Lane, Old Manali'
    });

    // Update hotels with adminId
    hotel1.adminId = admin1._id;
    await hotel1.save();
    hotel2.adminId = admin2._id;
    await hotel2.save();
    hotel3.adminId = admin3._id;
    await hotel3.save();

    // Staff
    const staff1 = await User.create({
      name: 'Sunita Verma (Front Desk Lead)',
      email: 'staff@hotel.com',
      password,
      role: 'staff',
      hotelId: hotel1._id,
      phone: '+91 98765 43210',
      department: 'Front Desk & Guest Services',
      designation: 'Senior Front Desk Officer',
      salary: 45000,
      dutyStatus: 'on_duty'
    });

    const staff2 = await User.create({
      name: 'Amit Patel (Head of Housekeeping)',
      email: 'staff.amit@hotel.com',
      password,
      role: 'staff',
      hotelId: hotel1._id,
      phone: '+91 98765 43211',
      department: 'Housekeeping',
      designation: 'Supervisor',
      salary: 38000,
      dutyStatus: 'on_duty'
    });

    const staff3 = await User.create({
      name: 'Chef Marco Rossi (Executive Chef)',
      email: 'staff.chef@hotel.com',
      password,
      role: 'staff',
      hotelId: hotel1._id,
      phone: '+91 98765 43212',
      department: 'Culinary & F&B',
      designation: 'Executive Head Chef',
      salary: 75000,
      dutyStatus: 'on_duty'
    });

    // Customers
    const customer1 = await User.create({
      name: 'Rohan Mehta (Valued Guest)',
      email: 'customer@hotel.com',
      password,
      role: 'customer',
      phone: '+91 99887 66554',
      address: 'Bandra West, Mumbai'
    });

    const customer2 = await User.create({
      name: 'Ananya Roy',
      email: 'ananya@gmail.com',
      password,
      role: 'customer',
      phone: '+91 99776 55443',
      address: 'Salt Lake Sector 5, Kolkata'
    });

    console.log('Inserting Rooms...');
    const room1 = await Room.create({
      hotelId: hotel1._id,
      roomNumber: '101',
      type: 'Presidential Suite',
      pricePerNight: 18500,
      floor: 1,
      capacity: 4,
      bedType: 'Double King',
      sizeSqFt: 850,
      amenities: ['Private Jacuzzi', 'Royal Balcony', '24/7 Butler Service', 'Complimentary Champagne', 'Smart 65-inch OLED', 'Marble En-suite Bath'],
      status: 'available',
      images: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'
      ],
      description: 'Our most lavish master suite overlooking the lush palace gardens with hand-carved mahogany and gold accents.'
    });

    const room2 = await Room.create({
      hotelId: hotel1._id,
      roomNumber: '102',
      type: 'Executive Suite',
      pricePerNight: 12500,
      floor: 1,
      capacity: 3,
      bedType: 'King Bed',
      sizeSqFt: 550,
      amenities: ['City Skyline View', 'Lounge Area', 'Nespresso Coffee Station', 'Ergonomic Work Desk', 'Walk-in Rain Shower'],
      status: 'booked',
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'
      ],
      description: 'Designed for corporate executives and discerning travelers seeking quiet elegance.'
    });

    const room3 = await Room.create({
      hotelId: hotel1._id,
      roomNumber: '103',
      type: 'Deluxe',
      pricePerNight: 8500,
      floor: 2,
      capacity: 2,
      bedType: 'King Bed',
      sizeSqFt: 420,
      amenities: ['Garden View', 'Soundproof Windows', 'High Speed Wi-Fi', 'Complimentary Breakfast'],
      status: 'available',
      images: [
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80'
      ]
    });

    const room4 = await Room.create({
      hotelId: hotel2._id,
      roomNumber: '201',
      type: 'Executive Suite',
      pricePerNight: 14000,
      floor: 2,
      capacity: 3,
      bedType: 'King Bed',
      sizeSqFt: 620,
      amenities: ['180° Ocean View', 'Private Plunge Pool', 'Beach Hammock', 'Direct Sand Access'],
      status: 'available',
      images: [
        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=80'
      ]
    });

    const room5 = await Room.create({
      hotelId: hotel3._id,
      roomNumber: '301',
      type: 'Super Deluxe',
      pricePerNight: 6500,
      floor: 3,
      capacity: 2,
      bedType: 'King Bed',
      sizeSqFt: 450,
      amenities: ['Wood-burning Fireplace', 'Panoramic Snow Mountain Balcony', 'Heated Flooring'],
      status: 'available',
      images: [
        'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1000&q=80'
      ]
    });

    console.log('Inserting Bookings & Bills...');
    const booking1 = await Booking.create({
      bookingNumber: 'BK-2026-1001',
      hotelId: hotel1._id,
      roomId: room2._id,
      customerId: customer1._id,
      checkInDate: new Date('2026-11-28'),
      checkOutDate: new Date('2026-12-01'),
      totalNights: 3,
      guests: 2,
      guestName: customer1.name,
      guestEmail: customer1.email,
      guestPhone: customer1.phone,
      specialRequests: 'Late check-in around 8 PM, please prepare feather pillows.',
      pricePerNight: 12500,
      totalAmount: 37500,
      status: 'confirmed',
      paymentStatus: 'paid'
    });

    const bill1 = await Bill.create({
      invoiceNumber: 'INV-2026-1001',
      bookingId: booking1._id,
      hotelId: hotel1._id,
      customerId: customer1._id,
      roomCharges: 37500,
      serviceTax: 1875,
      gst: 4500,
      discount: 2000,
      totalAmount: 41875,
      paymentMethod: 'Credit Card',
      paymentStatus: 'paid',
      transactionId: 'TXN-984210928',
      paidAt: new Date()
    });

    console.log('Inserting Salaries...');
    await Salary.insertMany([
      {
        hotelId: hotel1._id,
        staffId: staff1._id,
        month: 'November',
        year: 2026,
        baseSalary: 45000,
        bonus: 5000,
        deductions: 1200,
        netSalary: 48800,
        status: 'paid',
        paymentDate: new Date(),
        paymentMethod: 'Bank Transfer',
        remarks: 'Monthly salary credited + Diwali festival bonus'
      },
      {
        hotelId: hotel1._id,
        staffId: staff2._id,
        month: 'November',
        year: 2026,
        baseSalary: 38000,
        bonus: 2500,
        deductions: 800,
        netSalary: 39700,
        status: 'paid',
        paymentDate: new Date(),
        paymentMethod: 'Bank Transfer',
        remarks: 'Monthly salary credited on time'
      },
      {
        hotelId: hotel1._id,
        staffId: staff3._id,
        month: 'November',
        year: 2026,
        baseSalary: 75000,
        bonus: 8000,
        deductions: 2500,
        netSalary: 80500,
        status: 'paid',
        paymentDate: new Date(),
        paymentMethod: 'Bank Transfer',
        remarks: 'Executive Chef special incentive included'
      }
    ]);

    console.log('Inserting Feedbacks...');
    await Feedback.insertMany([
      {
        hotelId: hotel1._id,
        customerId: customer2._id,
        staffId: staff1._id,
        rating: 5,
        cleanlinessRating: 5,
        staffRating: 5,
        category: 'Staff Service',
        comment: 'Sunita at the front desk gave us the most hospitable royal welcome! Our anniversary stay was unforgettable. The food and ambience were world class.',
        reply: 'Thank you Ananya! It was our pleasure to celebrate with you at Grand Royal Palace.'
      },
      {
        hotelId: hotel1._id,
        customerId: customer1._id,
        staffId: staff3._id,
        rating: 5,
        cleanlinessRating: 5,
        staffRating: 5,
        category: 'Food & Dining',
        comment: 'Chef Marco Rossi prepared exquisite gourmet dishes that exceeded our expectations. The spa treatment was phenomenal as well.',
        reply: 'Thank you Rohan! Chef Marco and the entire team are thrilled to hear your review.'
      }
    ]);

    console.log('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
