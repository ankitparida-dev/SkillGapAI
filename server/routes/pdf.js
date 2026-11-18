const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Analysis = require('../models/Analysis');
const verifyToken = require('../middleware/auth');

// GET /api/pdf/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id);
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });

    // Create a new PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set headers so the browser downloads it
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="SkillGapAI_Report_${analysis._id}.pdf"`);

    // Pipe the PDF directly to the response
    doc.pipe(res);

    // --- Header ---
    doc.fontSize(24).fillColor('#3b82f6').text('SkillGapAI', { align: 'center' });
    doc.fontSize(12).fillColor('#64748b').text('Career Analysis Report', { align: 'center' });
    doc.moveDown(2);

    // --- Target Role ---
    doc.fontSize(16).fillColor('#0f172a').text(`Target Role Match: ${analysis.matchedRole}`);
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor('#475569').text(`ATS Score: ${analysis.atsScore}%`);
    doc.text(`Match Score: ${analysis.matchScore}%`);
    doc.moveDown(2);

    // --- Skills Found ---
    doc.fontSize(14).fillColor('#10b981').text('Skills Found:');
    doc.fontSize(11).fillColor('#334155').text(analysis.skillsFound.join(', ') || 'None');
    doc.moveDown(2);

    // --- Skill Gaps ---
    doc.fontSize(14).fillColor('#ef4444').text('Skill Gaps to Close:');
    doc.fontSize(11).fillColor('#334155').text(analysis.skillGaps.join(', ') || 'None');
    doc.moveDown(2);

    // --- Roadmap ---
    doc.fontSize(14).fillColor('#3b82f6').text('Your 4-Week Roadmap:');
    if (analysis.roadmap && analysis.roadmap.length > 0) {
      analysis.roadmap.forEach((step) => {
        doc.fontSize(11).fillColor('#334155').text(`Week ${step.week}: ${step.topic} (${step.skill})`);
        doc.moveDown(0.5);
      });
    } else {
      doc.fontSize(11).fillColor('#334155').text('No roadmap generated.');
    }

    doc.moveDown(2);
    doc.fontSize(10).fillColor('#94a3b8').text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });

    // Finalize the PDF
    doc.end();

  } catch (error) {
    console.error('PDF Error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

module.exports = router;