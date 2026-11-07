const { spawn } = require('child_process');
const path = require('path');

/**
 * Calls the Python ML engine and returns a Promise with the JSON result.
 * @param {string} pdfPath - The absolute path to the uploaded PDF file.
 * @param {string[]} githubSkills - Array of languages extracted from GitHub (optional).
 */
const runMLAnalysis = (pdfPath, githubSkills = []) => {
  return new Promise((resolve, reject) => {
    // 1. Define the path to the Python script (ml_engine/app.py)
    const pythonScriptPath = path.join(__dirname, '..', '..', 'ml_engine', 'app.py');
    
    // 2. Convert the GitHub skills array to a JSON string so we can pass it via CLI
    const githubSkillsString = JSON.stringify(githubSkills);
    
    // 3. Spawn the Python process with both arguments
    // Use 'python' on Windows, 'python3' on Mac/Linux
    const pythonProcess = spawn('python', [pythonScriptPath, pdfPath, githubSkillsString]);

    let resultData = '';
    let errorData = '';

    // 4. Listen to stdout (Syllabus: EventEmitter, Streams, Buffers)
    pythonProcess.stdout.on('data', (data) => {
      resultData += data.toString();
    });

    // 5. Listen to stderr for any Python errors
    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    // 6. Handle process completion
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

    // 7. Handle process errors
    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
};

module.exports = { runMLAnalysis };