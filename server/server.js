require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB } = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const hotelRoutes = require('./routes/hotels');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');
const billRoutes = require('./routes/bills');
const staffRoutes = require('./routes/staff');
const customerRoutes = require('./routes/customers');
const salaryRoutes = require('./routes/salaries');
const feedbackRoutes = require('./routes/feedback');
const statsRoutes = require('./routes/stats');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// URL normalization for Vercel serverless rewrites and edge proxying
app.use((req, res, next) => {
  // If Vercel rewrote URL to generic file path, restore original path from headers
  const forwarded = req.headers['x-forwarded-uri'] || 
                    req.headers['x-matched-path'] || 
                    req.headers['x-original-url'];
  
  if (forwarded && (req.url.startsWith('/api/index') || req.url.startsWith('/api/[...') || req.url === '/api' || req.url === '/api/')) {
    req.url = forwarded;
  }
  
  if (req.query && req.query.__path) {
    req.url = `/api/${req.query.__path}`;
  }
  
  next();
});

// Database connection initialization for serverless and local environments
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (e) {
    // continue in fallback mode
  }
  next();
});

// Health check endpoint (both /api/health and /health)
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date(),
    service: 'Hotel Management Multi-Panel System API'
  });
});

// API Routes - mount with both /api prefix and root prefix
// (Ensures routing works smoothly whether Vercel retains or strips the /api prefix)
const apiRoutes = [
  ['/auth', authRoutes],
  ['/hotels', hotelRoutes],
  ['/rooms', roomRoutes],
  ['/bookings', bookingRoutes],
  ['/bills', billRoutes],
  ['/staff', staffRoutes],
  ['/customers', customerRoutes],
  ['/salaries', salaryRoutes],
  ['/feedback', feedbackRoutes],
  ['/stats', statsRoutes]
];

apiRoutes.forEach(([path, router]) => {
  app.use(`/api${path}`, router);
  app.use(path, router);
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

// Start server locally (only when executed directly, not when imported by Vercel serverless functions)
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Hotel Management Server running on port ${PORT}`);
  });
};

if (!process.env.VERCEL && require.main === module) {
  startServer();
}

module.exports = app;
