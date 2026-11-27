const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  // If already connected in a warm serverless container, reuse existing connection
  if (mongoose.connection && mongoose.connection.readyState >= 1) {
    isConnected = true;
    return true;
  }

  // If running on Vercel without a custom MONGODB_URI, skip connecting to localhost to avoid 3-4s timeout
  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    console.log('ℹ️ Running on Vercel without MONGODB_URI. Operating in fast Memory/Mock Store Mode.');
    isConnected = false;
    return false;
  }

  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hotel_management';
    
    // Attempt connecting to MongoDB
    console.log(`Connecting to MongoDB...`);
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 3000
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`⚠️ MongoDB connection error: ${error.message}`);
    console.log(`ℹ️ Operating in Memory/Mock Fallback Mode if needed. The application will continue functioning.`);
    isConnected = false;
    return false;
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
