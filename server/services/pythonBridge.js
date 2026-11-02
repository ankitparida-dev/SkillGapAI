const { spawn } = require('child_process');
const path = require('path');

/**
 * Calls the Python ML engine and returns a Promise with the JSON result.
 * @param {string} pdfPath - The absolute path to the uploaded PDF file.
 */
const runMLAnalysis = (pdfPath) => {
  return new Promise((resolve, reject) => {
    // 1. Define the path to the Python script (ml_engine/app.py)
    const pythonScriptPath = path.join(__dirname, '..', '..', 'ml_engine', 'app.py');
    
    // 2. Spawn the Python process.
    // Note: Use 'python' on Windows. If you are on Mac/Linux, change this to 'python3'.
    const pythonProcess = spawn('python', [pythonScriptPath, pdfPath]);

    let resultData = '';
    let errorData = '';

    // 3. Listen to stdout (Syllabus: EventEmitter, Streams, Buffers)
    // As Python prints data, we append it to our string buffer
    pythonProcess.stdout.on('data', (data) => {
      resultData += data.toString();
    });

    // 4. Listen to stderr for any Python errors
    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    // 5. Handle process completion
    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        // Python exited with an error
        return reject(new Error(`Python script failed with code ${code}: ${errorData}`));
      }
      
      try {
        // Parse the JSON string returned by Python
        const parsedResult = JSON.parse(resultData);
        resolve(parsedResult);
      } catch (error) {
        reject(new Error(`Failed to parse JSON from Python output. Raw output: ${resultData}`));
      }
    });

    // 6. Handle process errors (e.g., Python is not installed)
    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
};

module.exports = { runMLAnalysis };