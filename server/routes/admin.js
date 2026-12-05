const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Analysis = require('../models/Analysis');
const Application = require('../models/Application');
const verifyToken = require('../middleware/auth');
const isAdmin = require('../middleware/admin');

// GET /api/admin/stats
router.get('/stats', verifyToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAnalyses = await Analysis.countDocuments();
    const totalApps = await Application.countDocuments();

    // Get the most recent 5 users
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt role');

    // Get the top 5 most matched roles
    const topRoles = await Analysis.aggregate([
      { $group: { _id: "$matchedRole", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      stats: { totalUsers, totalAnalyses, totalApps },
      recentUsers,
      topRoles
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;