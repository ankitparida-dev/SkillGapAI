const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/', (req, res) => {
  try {
    const csvPath = path.join(__dirname, '..', '..', 'ml_engine', 'data', 'processed', 'roles.csv');

    if (!fs.existsSync(csvPath)) {
      return res.status(404).json({ error: 'roles.csv not found' });
    }

    const csvData = fs.readFileSync(csvPath, 'utf8');
    const lines = csvData.split('\n').filter(line => line.trim() !== '');
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    // Find columns
    const roleIndex = headers.indexOf('base_devtype');
    const expIndex = headers.indexOf('experience_level'); // Read Experience

    if (roleIndex === -1) {
      return res.status(500).json({ error: 'Could not find base_devtype column' });
    }

    const uniqueRoles = new Set();
    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(',');
      if (columns[roleIndex]) {
        let rawRole = columns[roleIndex].replace(/"/g, '').trim();
        
        // Clean up the role name (e.g., "Developer, full-stack" -> "Full Stack Developer")
        if (rawRole.toLowerCase().includes('full-stack')) rawRole = 'Full Stack Developer';
        else if (rawRole.toLowerCase().includes('back-end')) rawRole = 'Backend Developer';
        else if (rawRole.toLowerCase().includes('front-end')) rawRole = 'Frontend Developer';
        else rawRole = rawRole.charAt(0).toUpperCase() + rawRole.slice(1);

        // Append Experience Level to make them unique (if it exists)
        let exp = '';
        if (expIndex !== -1 && columns[expIndex]) {
          exp = ` (${columns[expIndex].replace(/"/g, '').trim()})`;
        }

        uniqueRoles.add(rawRole + exp);
      }
    }

    const rolesArray = Array.from(uniqueRoles);
    console.log(`✅ Loaded ${rolesArray.length} roles from CSV.`);
    
    res.status(200).json(rolesArray);

  } catch (error) {
    console.error('Error reading roles:', error);
    res.status(500).json({ error: 'Failed to read roles' });
  }
});

module.exports = router;