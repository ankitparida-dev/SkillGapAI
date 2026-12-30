const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Analysis = require('../models/Analysis');
const Application = require('../models/Application');
const DynamicRole = require('../models/DynamicRole');
const verifyToken = require('../middleware/auth');
const isAdmin = require('../middleware/admin');
const { STAGING_COLUMNS } = require('../services/dynamicRoleIngestion');
const { loadBaseRoleCatalog } = require('../services/roleCatalog');

const csvValue = (value) => {
  const rawText = String(value ?? '');
  const safeText = /^[=+\-@\t\r]/.test(rawText) ? `'${rawText}` : rawText;
  return `"${safeText.replace(/"/g, '""')}"`;
};

const roleCsv = (roles) => [
  STAGING_COLUMNS.map(csvValue).join(','),
  ...roles.map((role) => STAGING_COLUMNS.map((column) => {
    if (column === 'respondent_sample_size') return csvValue(0);
    if (column === 'top_required_skills') return csvValue((role[column] || []).join('; '));
    return csvValue(column === 'roadmap' ? JSON.stringify(role[column] || []) : role[column]);
  }).join(',')),
].join('\r\n');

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

router.get('/jd-roles', verifyToken, isAdmin, async (req, res) => {
  try {
    const roles = await DynamicRole.find().sort({ createdAt: -1 }).lean();
    const baseKeys = new Set(loadBaseRoleCatalog().map((role) => role.normalized_key));
    res.json(roles.filter((role) => !baseKeys.has(role.normalized_key)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/jd-roles/export.csv', verifyToken, isAdmin, async (req, res) => {
  try {
    const approvedRoles = await DynamicRole.find({ status: 'approved' }).sort({ createdAt: 1 }).lean();
    const baseKeys = new Set(loadBaseRoleCatalog().map((role) => role.normalized_key));
    const exportRoles = approvedRoles.filter((role) => !baseKeys.has(role.normalized_key));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="approved-jd-roles.csv"');
    res.send(roleCsv(exportRoles));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/jd-roles/:roleId', verifyToken, isAdmin, async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be approved or rejected.' });
  }
  try {
    const role = await DynamicRole.findOneAndUpdate(
      { role_id: req.params.roleId },
      { $set: { status } },
      { new: true, runValidators: true }
    );
    if (!role) return res.status(404).json({ error: 'JD role not found' });
    return res.json(role);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/jd-roles/:roleId', verifyToken, isAdmin, async (req, res) => {
  try {
    const role = await DynamicRole.findOneAndDelete({ role_id: req.params.roleId });
    if (!role) return res.status(404).json({ error: 'JD role not found' });
    return res.json({ deleted: true, role_id: role.role_id });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;