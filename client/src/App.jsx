import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import HotelsList from './pages/superadmin/HotelsList';
import AdminsManage from './pages/superadmin/AdminsManage';
import Analytics from './pages/superadmin/Analytics';

// Hotel Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import RoomsManage from './pages/admin/RoomsManage';
import StaffManage from './pages/admin/StaffManage';
import CustomersManage from './pages/admin/CustomersManage';
import BookingsManage from './pages/admin/BookingsManage';
import BillsManage from './pages/admin/BillsManage';
import FeedbacksList from './pages/admin/FeedbacksList';

// Staff Pages
import StaffDashboard from './pages/staff/Dashboard';
import StaffSalaries from './pages/staff/Salaries';
import StaffTasks from './pages/staff/Tasks';
import StaffFeedbacks from './pages/staff/Feedbacks';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import ExploreHotels from './pages/customer/ExploreHotels';
import MyBookings from './pages/customer/MyBookings';
import CustomerFeedback from './pages/customer/Feedback';

// Panel Layout with Sidebar
function PanelLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Public Layout
function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* 1. Super Admin Panel */}
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<SuperAdminDashboard />} />
            <Route path="hotels" element={<HotelsList />} />
            <Route path="admins" element={<AdminsManage />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>

          {/* 2. Hotel Admin Panel */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="rooms" element={<RoomsManage />} />
            <Route path="customers" element={<CustomersManage />} />
            <Route path="staff" element={<StaffManage />} />
            <Route path="bookings" element={<BookingsManage />} />
            <Route path="bills" element={<BillsManage />} />
            <Route path="feedback" element={<FeedbacksList />} />
          </Route>

          {/* 3. Staff Panel */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin', 'superadmin']}>
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StaffDashboard />} />
            <Route path="salaries" element={<StaffSalaries />} />
            <Route path="tasks" element={<StaffTasks />} />
            <Route path="feedback" element={<StaffFeedbacks />} />
          </Route>

          {/* 4. Customer / Guest Panel */}
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin', 'superadmin']}>
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerDashboard />} />
            <Route path="explore" element={<ExploreHotels />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="feedback" element={<CustomerFeedback />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
