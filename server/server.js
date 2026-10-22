const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

// Import Routes
const analyzeRoutes = require('./routes/analyze');

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors()); // Allows React (port 5173) to talk to Express (port 5000)
app.use(morgan('dev')); // Logs every request to the console (Syllabus: Logging)
app.use(express.json()); // Parses incoming JSON bodies

// --- ROUTES ---

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'SkillGapAI Backend is running!',
    timestamp: new Date().toISOString()
  });
});

// Analyze Route (Handles PDF uploads)
app.use('/api', analyzeRoutes);

// 404 Handler (Syllabus: Error Handling)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});