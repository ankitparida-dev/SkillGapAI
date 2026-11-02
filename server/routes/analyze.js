const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { runMLAnalysis } = require('../services/pythonBridge');
const Analysis = require('../models/Analysis');
const fs = require('fs');

// Note: The route path is now just '/'
// Because in server.js we mapped it to '/api/analyze'
router.post('/', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const pdfPath = req.file.path;
    const originalName = req.file.originalname;
    
    console.log(`🧠 Calling Python ML Engine...`);

    const mlResult = await runMLAnalysis(pdfPath);

    // Save to MongoDB with the User ID from the token!
    const savedAnalysis = await Analysis.create({
      userId: req.user.userId, 
      fileName: originalName,
      atsScore: mlResult.ats_score,
      matchScore: mlResult.match_score,
      matchedRole: mlResult.matched_role,
      skillsFound: mlResult.skills_found,
      skillGaps: mlResult.skill_gaps,
      roadmap: mlResult.roadmap
    });

    console.log(`💾 Result saved for User: ${req.user.userId}`);

    fs.unlink(pdfPath, (err) => {
      if (err) console.error('Failed to delete temp file:', err);
    });

    res.status(200).json(savedAnalysis);

  } catch (error) {
    console.error('❌ Analysis Error:', error.message);
    res.status(500).json({ error: 'Failed to analyze resume. ' + error.message });
  }
});

module.exports = router;