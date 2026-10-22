const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

// POST /api/analyze
// 'resume' is the field name we will use in Postman and React
router.post('/analyze', upload.single('resume'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    // For Day 1 & 2, we just verify the file uploaded successfully
    res.status(200).json({
      message: 'File uploaded successfully!',
      file: {
        name: req.file.filename,
        size: `${(req.file.size / 1024 / 1024).toFixed(2)} MB`,
        path: req.file.path
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;