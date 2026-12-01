const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const verifyToken = require('../middleware/auth');

// GET all applications for a user
router.get('/', verifyToken, async (req, res) => {
  try {
    const apps = await Application.find({ userId: req.user.userId }).sort({ dateApplied: -1 });
    res.status(200).json(apps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new application
router.post('/', verifyToken, async (req, res) => {
  try {
    const { company, role, status, interviewRound } = req.body;
    const newApp = await Application.create({
      userId: req.user.userId,
      company,
      role,
      status: status || 'Applied',
      interviewRound: interviewRound || 'None'
    });
    res.status(201).json(newApp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update status/round
// PATCH update status/round
router.patch('/:id', verifyToken, async (req, res) => {
  try {
    const { status, interviewRound, rejectionRound } = req.body;
    const updated = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status, interviewRound, rejectionRound }, // Update all three
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Application not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// DELETE application
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Application.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;