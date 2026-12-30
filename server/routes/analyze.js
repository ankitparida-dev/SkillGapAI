const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { runMLAnalysis } = require('../services/pythonBridge');
const { fetchGitHubSkills, normalizeGitHubUsername } = require('../services/githubService');
const Analysis = require('../models/Analysis');
const {
  appendRoleToStagingCsv,
  createDynamicRoleFromJd,
} = require('../services/dynamicRoleIngestion');
const { loadBaseRoleCatalog } = require('../services/roleCatalog');
const verifyToken = require('../middleware/auth');
const fs = require('fs');
const logger = require('../utils/logger'); // 🚨 Import Winston

// POST /api/analyze
router.post('/', verifyToken, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'jdFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const resumeFile = req.files['resume'] ? req.files['resume'][0] : null;
    const jdFile = req.files['jdFile'] ? req.files['jdFile'][0] : null;

    if (!resumeFile) {
      logger.warn('Analysis rejected: No resume file uploaded');
      return res.status(400).json({ error: 'Please upload a resume PDF' });
    }

    const pdfPath = resumeFile.path;
    const jdPdfPath = jdFile ? jdFile.path : "none";
    const originalName = resumeFile.originalname;
    let githubUsername = req.body.githubUsername?.trim() || null;
    if (githubUsername) {
      try {
        githubUsername = normalizeGitHubUsername(githubUsername);
      } catch (error) {
        if (resumeFile) fs.unlink(resumeFile.path, () => {});
        if (jdFile) fs.unlink(jdFile.path, () => {});
        return res.status(400).json({ error: error.message });
      }
    }
    const targetRole = req.body.targetRole || ""; 

    logger.info(`Starting analysis for: ${originalName} (User: ${req.user.userId})`);

    // Fetch GitHub Data
    let githubData = { verifiedSkills: [], stats: null };
    if (githubUsername) {
      logger.info(`Fetching GitHub data for: ${githubUsername}`);
      const data = await fetchGitHubSkills(githubUsername);
      if (data) githubData = data;
    }

    logger.info(`Calling ML service for PDF: ${originalName}`);
    
    // Forward the uploaded files to the warm ML service.
    const mlResult = await runMLAnalysis(pdfPath, githubData.verifiedSkills, targetRole, jdPdfPath);

    logger.info(`ML Analysis complete. Top Role: ${mlResult.matched_role || 'N/A'}`);

    let createdRole = null;
    if (jdFile && mlResult.role_title) {
      createdRole = await createDynamicRoleFromJd({
        roleTitle: mlResult.role_title,
        experienceLevel: mlResult.experience_level,
        skills: mlResult.extracted_skills || mlResult.jd_required_skills || [],
        baseRoles: loadBaseRoleCatalog(),
      });
      if (createdRole && process.env.ENABLE_JD_CSV_EXPORT === 'true') {
        try {
          await appendRoleToStagingCsv(createdRole);
        } catch (error) {
          logger.warn(`Unable to append JD role to local staging CSV: ${error.message}`);
        }
      }
    }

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
      githubStats: githubData.stats,
      topMatches: mlResult.top_matches || mlResult.top_recommendations || [],
      predictedRoleFamily: mlResult.predicted_role_family,
      hireBand: mlResult.hire_band,
      confidencePct: mlResult.confidence_pct,
      needsReview: mlResult.needs_review
    });

    logger.info(`Analysis saved to MongoDB (ID: ${savedAnalysis._id})`);

    // Cleanup files
    fs.unlink(pdfPath, () => {});
    if (jdFile) fs.unlink(jdPdfPath, () => {});
    logger.info(`Temp files cleaned up`);

    res.status(200).json({
      ...savedAnalysis.toObject(),
      top_matches: mlResult.top_matches || mlResult.top_recommendations || [],
      predicted_role_family: mlResult.predicted_role_family,
      hire_band: mlResult.hire_band,
      confidence_pct: mlResult.confidence_pct,
      needs_review: mlResult.needs_review,
      createdRole: createdRole ? createdRole.toObject() : null,
    });

  } catch (error) {
    logger.error('Analysis Error:', error);
    if (req.files) {
        if (req.files['resume']) fs.unlink(req.files['resume'][0].path, () => {});
        if (req.files['jdFile']) fs.unlink(req.files['jdFile'][0].path, () => {});
    }
    res.status(500).json({ error: 'Failed to analyze. ' + error.message });
  }
});

// GET history
router.get('/history', verifyToken, async (req, res) => {
  try {
    logger.info(`Fetching history for user: ${req.user.userId}`);
    const history = await Analysis.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(history);
  } catch (error) {
    logger.error('History Fetch Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;