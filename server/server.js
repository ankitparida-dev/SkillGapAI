// 🚨 FIX: Only run this on your local Windows machine, not on Render/Linux
if (process.env.NODE_ENV !== 'production') {
  const dns = require('node:dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const logger = require('./utils/logger'); // 🚨 Import Winston
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/auth');
const analyzeRoutes = require('./routes/analyze');
const rolesRoutes = require('./routes/roles');
const roadmapRoutes = require('./routes/roadmaps');
const mlRoutes = require('./routes/ml');
const pdfRoutes = require('./routes/pdf');
const applicationRoutes = require('./routes/applications');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// --- DATABASE CONNECTION ---
logger.info('Connecting to MongoDB Atlas...');
mongoose.connect(process.env.MONGO_URI)
  .then(() => logger.info('✅ Connected to MongoDB Atlas'))
  .catch((err) => {
    logger.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  });

// --- MIDDLEWARE ---
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true
}));

app.use(express.json());

// 🚨 MORGAN INTEGRATION: Log HTTP requests via Winston
app.use(morgan('dev', { stream: logger.stream }));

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
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/ml/analyze', analyzeRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);

// --- 404 FALLBACK ---
app.use((req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Start the server
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
});