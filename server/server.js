const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/auth');       // NEW
const analyzeRoutes = require('./routes/analyze');
const verifyToken = require('./middleware/auth'); // NEW

const app = express();
const PORT = process.env.PORT || 5000;

// DATABASE CONNECTION
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1); 
  });

// MIDDLEWARE
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ROUTES
app.use('/api/auth', authRoutes); // Public route (Register/Login)

// PROTECTED ROUTE: We add verifyToken here!
app.use('/api/analyze', verifyToken, analyzeRoutes); 

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});