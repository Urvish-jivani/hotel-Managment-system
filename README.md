# 🏨 GrandStay Pro - Multi-Hotel Management System (MERN Stack)

A complete, production-ready Full-Stack Hotel Management System built with **React, Node.js, Express, Tailwind CSS, and MongoDB**.

Designed with **Four Role-Based Independent Panels**:
1. **Super Admin Panel** (`/superadmin`): Multi-hotel portfolio management, hotel insertion/deletion/updates, global monthly income & lifetime revenue analytics, administrator assignments.
2. **Hotel Admin Panel** (`/admin`): Hotel operations, room inventory management (price, type, status, amenities), staff registration & monthly salary disbursements, customer bookings, payment billing, and customer reviews.
3. **Staff Panel** (`/staff`): Staff profile & duty toggle (On Duty / Off Duty), monthly salary history & payslips download, room service & housekeeping task checklist, guest compliments & ratings.
4. **Customer / Guest Panel** (`/customer`): Dynamic room discovery, live room availability, booking flow with instant payment simulation, automated itemized tax invoice generation (`INV-...`), bill history, and verified hotel & staff ratings.

---

## 🔑 Quick Demo Login Credentials (Default Password: `admin123`)

| Role | Email / Identifier | Password | Access Panel |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@hotel.com` | `admin123` | `/superadmin` |
| **Hotel Admin (Grand Royal)** | `admin@hotel.com` | `admin123` | `/admin` |
| **Hotel Admin (Prashant Yadav)** | `prashant@hotel.com` or `Prashant Yadav` | `admin123` | `/admin` |
| **Staff Member** | `staff@hotel.com` | `admin123` | `/staff` |
| **Customer / Guest** | `customer@hotel.com` | `admin123` | `/customer` |

> 💡 **Flexible Login**: You can log in using either your **Email Address** OR your **Full Name / Username** (e.g. typing `Prashant Yadav` or `prashant@hotel.com`).

> 💡 **Quick Demo Switcher**: The login page and top navbar include 1-click test buttons to instantly switch between all 4 panels without typing credentials!

---

## 🌟 Key Features

- **Common Authentication**:
  - Unified Login page that auto-detects user role and redirects immediately to the permitted panel.
  - Unified Registration page with prominent toggle buttons: **Customer Registration** vs **Staff Registration** (with hotel selection and department designation).
- **Online MongoDB Database**:
  - Full Mongoose schema definitions for `User`, `Hotel`, `Room`, `Booking`, `Bill`, `Salary`, and `Feedback`.
  - Resilient In-Memory fallback mode: If MongoDB URI is not yet configured, the system operates seamlessly in demo mode without crashing, and switches to MongoDB Atlas automatically once configured in `.env`.
- **Dynamic Room Inventory**:
  - Admin can add, edit, or delete rooms (Deluxe, Super Deluxe, Executive Suite, Presidential Suite).
  - Status updates (Available, Booked, Cleaning) sync dynamically when guests make reservations or staff complete room cleaning.
- **Automated Tax Billing & Invoicing**:
  - Automatic invoice calculation (Room charges + 12% GST + 5% service tax - discount).
  - High-quality printable & downloadable Tax Invoice with itemized breakdown and transaction reference.
- **Monthly Staff Payroll**:
  - Admins can disburse monthly salaries (Base, bonuses, deductions, net salary).
  - Staff can view their monthly salary slips and print statements.
- **Customer Ratings & Staff Reviews**:
  - Guests submit star ratings (1 to 5) for overall stay, cleanliness, and staff hospitality.
  - Admin can post official responses to guest feedback.

---

## 🚀 Running Locally

### 1. Prerequisites
- **Node.js** (v18 or v20+)
- **MongoDB** (Local instance or free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster)

### 2. Setup & Installation
```bash
# Clone or navigate to the project directory
cd "Hotel Managment"

# Install all dependencies (root, backend, and frontend)
npm run install:all
```

### 3. Environment Configuration
Create or edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/hotel_management?retryWrites=true&w=majority
JWT_SECRET=supersecret_hotel_management_jwt_key_2026
NODE_ENV=development
```

### 4. Seed Sample Database (Optional but recommended)
Populate sample hotels, rooms, staff members, bookings, and salary records:
```bash
npm run seed
```

### 5. Launch the Application
Run both backend API and React frontend concurrently:
```bash
npm run dev
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`

---

## 🐙 Pushing to GitHub

To push this project to your GitHub repository:

```bash
# 1. Initialize git in the root folder
git init

# 2. Add all files
git add .

# 3. Create your initial commit
git commit -m "Initial commit: Multi-Panel Hotel Management System (React, Node, MongoDB)"

# 4. Link your remote GitHub repository
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git

# 5. Push to GitHub
git push -u origin main
```

*(Note for macOS users: If `git` prompts for developer tools, run `xcode-select --install` in your terminal to enable command line tools).*

---

## ☁️ Deploying Live on Vercel

The project includes a ready-to-deploy `vercel.json` configured for both frontend SPA routing and backend API routes.

### Method 1: Using Vercel Dashboard (Easiest)
1. Push your repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
3. Import your GitHub repository (`hotel-management-system`).
4. In the **Environment Variables** section, add:
   - `MONGODB_URI`: `mongodb+srv://<user>:<password>@cluster0.mongodb.net/hotel_management?retryWrites=true&w=majority`
   - `JWT_SECRET`: `your_random_secure_jwt_secret_key`
   - `NODE_ENV`: `production`
5. Click **"Deploy"**!
6. Vercel will build the React application and deploy the API serverless endpoints live within seconds.

---

## 📁 Project Architecture

```
Hotel Managment/
├── client/                     # React Frontend (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Navbar, Sidebar, ProtectedRoute, InvoiceModal, StatsCard, Modal
│   │   ├── context/            # AuthContext (JWT, Login, Register, Quick Demo Switcher)
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Landing page with featured hotels & search
│   │   │   ├── Login.jsx       # Unified 4-role login page with demo presets
│   │   │   ├── Register.jsx    # Unified registration (Customer & Staff tabs)
│   │   │   ├── superadmin/     # Super Admin Panel (Dashboard, Hotels, Admins, Analytics)
│   │   │   ├── admin/          # Hotel Admin Panel (Dashboard, Rooms, Staff, Bookings, Bills, Feedback)
│   │   │   ├── staff/          # Staff Panel (Dashboard, Salaries, Tasks, Feedback)
│   │   │   └── customer/       # Customer Panel (Dashboard, Explore, Bookings, Feedback)
│   │   ├── services/api.js     # Axios API service with JWT authorization header
│   │   ├── App.jsx             # React Router with role-based protected routes
│   │   └── main.jsx
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── server/                     # Node.js + Express Backend
│   ├── config/db.js            # MongoDB Mongoose connection + In-Memory fallback
│   ├── models/                 # Mongoose Models: User, Hotel, Room, Booking, Bill, Salary, Feedback
│   ├── routes/                 # Express API routes
│   │   ├── auth.js             # Register, Login, Me, Profile update
│   │   ├── hotels.js           # Super Admin hotel CRUD & public listings
│   │   ├── rooms.js            # Room inventory CRUD & availability status
│   │   ├── bookings.js         # Customer booking creation & admin management
│   │   ├── bills.js            # Itemized tax bills & invoice details
│   │   ├── staff.js            # Staff roster & profile updates
│   │   ├── salaries.js         # Staff monthly salary disbursements
│   │   ├── feedback.js         # Ratings & reviews system
│   │   └── stats.js            # Super Admin & Admin analytics aggregations
│   ├── utils/mockStore.js      # In-memory dynamic fallback store
│   ├── seed.js                 # Database seed script with rich luxury demo data
│   └── server.js               # Express application entry point
│
├── api/index.js                # Vercel Serverless Function entry point
├── vercel.json                 # Vercel deployment configuration
├── package.json                # Root scripts (concurrent dev runner)
└── README.md                   # Full documentation & deployment guide
```

---

## 🛡️ License
MIT License. Free for personal, commercial, and educational use.
