const express = require('express');
const DynamicRole = require('../models/DynamicRole');
const logger = require('../utils/logger');
const { formatDynamicRole, loadBaseRoleCatalog } = require('../services/roleCatalog');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [baseRoles, dynamicRoles] = await Promise.all([
      Promise.resolve(loadBaseRoleCatalog()),
      DynamicRole.find({ status: { $ne: 'rejected' } }).sort({ createdAt: -1 }).lean(),
    ]);
    const baseKeys = new Set(baseRoles.map((role) => role.normalized_key));
    const uniqueDynamicRoles = dynamicRoles
      .filter((role) => !baseKeys.has(role.normalized_key))
      .map(formatDynamicRole);
    res.json([...baseRoles, ...uniqueDynamicRoles]);
  } catch (error) {
    logger.error('Failed to load role catalog', error);
    res.status(500).json({ error: 'Failed to load roles' });
  }
});

router.get('/:roleId', async (req, res) => {
  try {
    const dynamicRole = await DynamicRole.findOne({
      role_id: req.params.roleId,
      status: { $ne: 'rejected' },
    }).lean();
    if (dynamicRole) return res.json(formatDynamicRole(dynamicRole));

    const baseRole = loadBaseRoleCatalog().find((role) => role.role_id === req.params.roleId);
    if (!baseRole) return res.status(404).json({ error: 'Role not found' });
    return res.json(baseRole);
  } catch (error) {
    logger.error('Failed to load role', error);
    return res.status(500).json({ error: 'Failed to load role' });
  }
});

module.exports = router;
