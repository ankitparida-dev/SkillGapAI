const axios = require('axios');
const express = require('express');
const DynamicRole = require('../models/DynamicRole');
const verifyToken = require('../middleware/auth');
const isAdmin = require('../middleware/admin');

const router = express.Router();
const ML_SERVICE_URL = (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000')
  .trim()
  .replace(/\/+$/, '');

router.post('/reload', verifyToken, isAdmin, async (req, res) => {
  const apiKey = process.env.ML_SERVICE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'ML service reload is not configured.' });
  }

  try {
    const approvedRoles = await DynamicRole.find({ status: 'approved' }).lean();
    const response = await axios.post(
      `${ML_SERVICE_URL}/reload-roles`,
      { roles: approvedRoles },
      {
        headers: { 'X-ML-Service-Key': apiKey },
        timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 120000),
      }
    );
    return res.json(response.data);
  } catch (error) {
    const status = error.response?.status === 503 ? 503 : 502;
    return res.status(status).json({
      error: 'Unable to reload the ML role-matching catalog.',
    });
  }
});

module.exports = router;
