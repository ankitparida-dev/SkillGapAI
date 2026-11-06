const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// 1. Create a dictionary to clean up the messy CSV names
const roleMapping = {
  'developer, full-stack': 'Full Stack Developer',
  'developer, back-end': 'Backend Developer',
  'developer, front-end': 'Frontend Developer',
  'data scientist or machine learning specialist': 'Data Scientist',
  'data or business analyst': 'Data Analyst',
  'engineering manager': 'Engineering Manager',
  'devops specialist': 'DevOps Engineer',
  'database administrator': 'Database Administrator',
  'designer': 'UI/UX Designer',
  'product manager': 'Product Manager',
};

router.get('/', (req, res) => {
  try {
    const csvPath = path.join(__dirname, '..', '..', 'ml_engine', 'data', 'processed', 'roles.csv');

    if (!fs.existsSync(csvPath)) {
      return res.status(404).json({ error: 'roles.csv not found' });
    }

    const csvData = fs.readFileSync(csvPath, 'utf8');
    const lines = csvData.split('\n').filter(line => line.trim() !== '');
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const roleIndex = headers.indexOf('base_devtype');

    const uniqueRoles = new Set();
    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(',');
      if (columns[roleIndex]) {
        let rawRole = columns[roleIndex].replace(/"/g, '').trim().toLowerCase();
        
        // 2. Translate the messy name to the clean name!
        let cleanRole = roleMapping[rawRole] || rawRole; 
        
        // Capitalize the first letter if it's not in the mapping
        cleanRole = cleanRole.charAt(0).toUpperCase() + cleanRole.slice(1);

        if (cleanRole && cleanRole !== 'Na') {
          uniqueRoles.add(cleanRole);
        }
      }
    }

    const rolesArray = Array.from(uniqueRoles);
    console.log(`✅ Loaded ${rolesArray.length} roles:`, rolesArray);
    
    res.status(200).json(rolesArray);

  } catch (error) {
    console.error('Error reading roles:', error);
    res.status(500).json({ error: 'Failed to read roles' });
  }
});

module.exports = router;