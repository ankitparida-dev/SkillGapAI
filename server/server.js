// 1. Force Google DNS to fix MongoDB Atlas connection issues on Windows
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/auth');
const analyzeRoutes = require('./routes/analyze');
const rolesRoutes = require('./routes/roles'); // NEW: Import roles route
const verifyToken = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// --- DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1); 
  });

// --- MIDDLEWARE ---
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// --- ROUTES ---

// Basic Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is working!',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
  });
});

// Auth Routes (Login / Register)
app.use('/api/auth', authRoutes);

// Roles Route (Fetches from CSV)
app.use('/api/roles', rolesRoutes); // NEW: Connect the roles route

// Protected Analyze Routes (Upload PDF / History)
app.use('/api/analyze', verifyToken, analyzeRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});