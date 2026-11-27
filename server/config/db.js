const mongoose = require('mongoose');

let isConnected = false;
let lastAttempt = 0;
const RETRY_INTERVAL = 60000; // Only retry once every 60 seconds if MongoDB is offline

const connectDB = async () => {
  // If already connected in a warm serverless container, reuse existing connection
  if (mongoose.connection && mongoose.connection.readyState >= 1) {
    isConnected = true;
    return true;
  }

  // If running on Vercel without a custom MONGODB_URI, skip connecting to localhost to avoid timeout
  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    isConnected = false;
    return false;
  }

  const now = Date.now();
  if (lastAttempt && (now - lastAttempt < RETRY_INTERVAL) && !isConnected) {
    // Fail fast! Return false immediately without 3-second delay on every request
    return false;
  }

  lastAttempt = now;
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hotel_management';
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 1500
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`⚠️ MongoDB not connected (${error.message}). Fast Memory/Mock Fallback Mode active.`);
    isConnected = false;
    return false;
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
