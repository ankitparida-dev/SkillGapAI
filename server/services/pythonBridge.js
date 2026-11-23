const { spawn } = require('child_process');
const path = require('path');

const runMLAnalysis = (pdfPath, githubSkills = [], targetRole = "") => {
  return new Promise((resolve, reject) => {
    const pythonScriptPath = path.join(__dirname, '..', '..', 'ml_engine', 'app.py');
    const githubSkillsString = JSON.stringify(githubSkills);
    
    // Pass all 4 arguments: script, pdf, githubSkills, targetRole
    const pythonProcess = spawn('python', [pythonScriptPath, pdfPath, githubSkillsString, targetRole]);

    let resultData = '';
    let errorData = '';

    pythonProcess.stdout.on('data', (data) => {
      resultData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      const text = data.toString();
      errorData += text;
      process.stderr.write(text); // Print all Python logs to terminal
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