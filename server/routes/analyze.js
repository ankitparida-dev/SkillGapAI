const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { runMLAnalysis } = require('../services/pythonBridge');
const { fetchGitHubSkills } = require('../services/githubService');
const Analysis = require('../models/Analysis');
const verifyToken = require('../middleware/auth');
const fs = require('fs');

// POST /api/analyze
router.post('/', verifyToken, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'jdFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const resumeFile = req.files['resume'] ? req.files['resume'][0] : null;
    const jdFile = req.files['jdFile'] ? req.files['jdFile'][0] : null;

    if (!resumeFile) {
      return res.status(400).json({ error: 'Please upload a resume PDF' });
    }

    const pdfPath = resumeFile.path;
    const jdPdfPath = jdFile ? jdFile.path : "none";
    const originalName = resumeFile.originalname;
    const githubUsername = req.body.githubUsername || null;
    const targetRole = req.body.targetRole || ""; 

    // Fetch GitHub Data
    let githubData = { verifiedSkills: [], stats: null };
    if (githubUsername) {
      const data = await fetchGitHubSkills(githubUsername);
      if (data) githubData = data;
    }

    console.log(`🧠 Calling Python ML Engine...`);
    
    // Call Python with 4 arguments
    const mlResult = await runMLAnalysis(pdfPath, githubData.verifiedSkills, targetRole, jdPdfPath);

    // Save to MongoDB
    const savedAnalysis = await Analysis.create({
      userId: req.user.userId,
      fileName: originalName,
      atsScore: mlResult.ats_score,
      matchScore: mlResult.match_score,
      matchedRole: mlResult.matched_role,
      topRecommendations: mlResult.top_recommendations || [], 
      skillsFound: mlResult.skills_found,
      githubVerified: mlResult.github_verified, 
      skillGaps: mlResult.skill_gaps,
      roadmap: mlResult.roadmap,
      jdMatchScore: mlResult.jd_match_score,
      jdMissingSkills: mlResult.jd_missing_skills,
      githubUsername: githubUsername,
      githubStats: githubData.stats
    });

    // Cleanup files
    fs.unlink(pdfPath, () => {});
    if (jdFile) fs.unlink(jdPdfPath, () => {});

    res.status(200).json(savedAnalysis);

  } catch (error) {
    console.error('❌ Analysis Error:', error.message);
    // Cleanup on error
    if (req.files) {
        if (req.files['resume']) fs.unlink(req.files['resume'][0].path, () => {});
        if (req.files['jdFile']) fs.unlink(req.files['jdFile'][0].path, () => {});
    }
    res.status(500).json({ error: 'Failed to analyze. ' + error.message });
  }
});

// GET history (unchanged)
router.get('/history', verifyToken, async (req, res) => {
  try {
    const history = await Analysis.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;