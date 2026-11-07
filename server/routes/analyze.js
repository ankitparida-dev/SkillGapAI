const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { runMLAnalysis } = require('../services/pythonBridge');
const { fetchGitHubSkills } = require('../services/githubService');
const Analysis = require('../models/Analysis');
const verifyToken = require('../middleware/auth');
const fs = require('fs');

// ==========================================
// POST /api/analyze (Upload and Analyze)
// ==========================================
router.post('/', verifyToken, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const pdfPath = req.file.path;
    const originalName = req.file.originalname;
    const githubUsername = req.body.githubUsername || null;

    // 1. Fetch GitHub Data (if provided)
    let githubData = { verifiedSkills: [], stats: null };
    if (githubUsername) {
      console.log(`🐙 Fetching GitHub data for: ${githubUsername}`);
      const data = await fetchGitHubSkills(githubUsername);
      if (data) githubData = data;
    }

    console.log(`🧠 Calling Python ML Engine...`);

    // 2. Call Python ML Engine (passing resume + github skills)
    const mlResult = await runMLAnalysis(pdfPath, githubData.verifiedSkills);

    // 3. Save to MongoDB
    const savedAnalysis = await Analysis.create({
      userId: req.user.userId,
      fileName: originalName,
      atsScore: mlResult.ats_score,
      matchScore: mlResult.match_score,
      matchedRole: mlResult.matched_role,
      skillsFound: mlResult.skills_found,
      githubVerified: mlResult.github_verified, 
      skillGaps: mlResult.skill_gaps,
      roadmap: mlResult.roadmap,
      githubUsername: githubUsername,
      githubStats: githubData.stats // <-- Saving full stats to DB
    });

    console.log(`💾 Result saved to MongoDB with ID: ${savedAnalysis._id}`);

    // 4. Delete temp PDF
    fs.unlink(pdfPath, (err) => {
      if (err) console.error('Failed to delete temp file:', err);
    });

    // 5. Send response
    res.status(200).json(savedAnalysis);

  } catch (error) {
    console.error('❌ Analysis Error:', error.message);
    if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
    res.status(500).json({ error: 'Failed to analyze resume. ' + error.message });
  }
});

// ==========================================
// GET /api/analyze/history (Get User History)
// ==========================================
router.get('/history', verifyToken, async (req, res) => {
  try {
    const history = await Analysis.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(history);
  } catch (error) {
    console.error('❌ History Fetch Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;