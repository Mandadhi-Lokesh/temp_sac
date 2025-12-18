const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./backend/config/db');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes - Updated all paths to include 'backend' directory
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/shows', require('./backend/routes/shows'));
app.use('/api/book', require('./backend/routes/booking'));
app.use('/api/admin', require('./backend/routes/admin'));
app.use('/api/qr', require('./backend/routes/qr'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'SAC Booking API is running' });
});

// Database test route
app.get('/api/db-test', (req, res) => {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState === 1) {
    res.json({ success: true, message: 'MongoDB connection working' });
  } else {
    res.status(500).json({ success: false, message: 'MongoDB not connected' });
  }
});

// Serve static frontend build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
  });
}

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await connectDB();
    
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('🔗 MongoDB: Connected successfully');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();