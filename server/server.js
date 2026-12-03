// 🚨 FIX: Only run this on your local Windows machine, not on Render/Linux
if (process.env.NODE_ENV !== 'production') {
  const dns = require('node:dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/auth');
const analyzeRoutes = require('./routes/analyze');
const rolesRoutes = require('./routes/roles');
const pdfRoutes = require('./routes/pdf');
const applicationRoutes = require('./routes/applications');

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
// Supports comma-separated URLs in CLIENT_URL (e.g. "http://localhost:5173,https://your-app.vercel.app")
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like curl, Postman, or Render health checks)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true
}));

app.use(morgan('dev'));
app.use(express.json());

// --- ROUTES ---
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    service: 'SkillGapAI Backend API',
    health: '/api/health'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is working!',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/applications', applicationRoutes);

// --- 404 FALLBACK (Must stay after all valid routes) ---
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});