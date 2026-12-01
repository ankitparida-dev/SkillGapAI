const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Calls the Python ML engine and returns a Promise with the JSON result.
 */
const runMLAnalysis = (pdfPath, githubSkills = [], targetRole = "", jdPdfPath = "none") => {
  return new Promise((resolve, reject) => {
    
    // 🚨 PATH LOGIC: Check if running in Docker (Render) or Locally
    let pythonScriptPath = '/app/ml_engine/app.py'; // Docker path
    
    if (!fs.existsSync(pythonScriptPath)) {
      // Fallback to local Windows/Mac path
      pythonScriptPath = path.join(__dirname, '..', '..', 'ml_engine', 'app.py');
    }

    const githubSkillsString = JSON.stringify(githubSkills);
    
    // Spawn Python with all 5 arguments
    const pythonProcess = spawn('python', [
      pythonScriptPath, 
      pdfPath, 
      githubSkillsString, 
      targetRole, 
      jdPdfPath
    ]);

    let resultData = '';
    let errorData = '';

    // Listen to stdout (JSON result)
    pythonProcess.stdout.on('data', (data) => {
      resultData += data.toString();
    });

    // Listen to stderr (Logs and errors)
    pythonProcess.stderr.on('data', (data) => {
      const text = data.toString();
      errorData += text;
      process.stderr.write(text); 
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python script failed with code ${code}: ${errorData}`));
      }
      try {
        const parsedResult = JSON.parse(resultData);
        resolve(parsedResult);
      } catch (error) {
        reject(new Error(`Failed to parse JSON from Python output. Raw output: ${resultData}`));
      }
    });

    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
};

module.exports = { runMLAnalysis };