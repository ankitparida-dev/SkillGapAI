const express = require('express');
const DynamicRole = require('../models/DynamicRole');
const logger = require('../utils/logger');
const { loadBaseRoleCatalog } = require('../services/roleCatalog');

const router = express.Router();

router.get('/:roleId', async (req, res) => {
  try {
    const dynamicRole = await DynamicRole.findOne({
      role_id: req.params.roleId,
      status: { $ne: 'rejected' },
    }).select('role_id base_devtype roadmap source status');
    if (dynamicRole) {
      return res.json({
        role_id: dynamicRole.role_id,
        role: dynamicRole.base_devtype,
        roadmap: dynamicRole.roadmap,
        source: dynamicRole.source,
        status: dynamicRole.status,
      });
    }

    const baseRole = loadBaseRoleCatalog().find((role) => role.role_id === req.params.roleId);
    if (!baseRole) return res.status(404).json({ error: 'Roadmap not found' });
    return res.json({
      role_id: baseRole.role_id,
      role: baseRole.role,
      roadmap: baseRole.roadmap,
      source: baseRole.source,
      status: baseRole.status,
    });
  } catch (error) {
    logger.error('Failed to load roadmap', error);
    return res.status(500).json({ error: 'Failed to load roadmap' });
  }
});

module.exports = router;
