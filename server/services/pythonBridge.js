const axios = require('axios');
const fs = require('fs');

const ML_SERVICE_URL = (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000')
  .trim()
  .replace(/\/+$/, '');
const configuredTimeout = process.env.ML_SERVICE_TIMEOUT_MS;
const ML_SERVICE_TIMEOUT_MS = configuredTimeout === undefined
  ? 120000
  : Number(configuredTimeout);

if (!Number.isSafeInteger(ML_SERVICE_TIMEOUT_MS) || ML_SERVICE_TIMEOUT_MS <= 0) {
  throw new Error('ML_SERVICE_TIMEOUT_MS must be a positive integer.');
}

const runMLAnalysis = async (pdfPath, githubSkills = [], targetRole = '', jdPdfPath = 'none') => {
  const payload = {
    skills: githubSkills,
    github_skills: githubSkills,
    target_role: targetRole,
    resume_pdf_base64: await fs.promises.readFile(pdfPath, { encoding: 'base64' }),
  };

  if (jdPdfPath !== 'none') {
    payload.jd_pdf_base64 = await fs.promises.readFile(jdPdfPath, { encoding: 'base64' });
  }

  const response = await axios.post(`${ML_SERVICE_URL}/analyze`, payload, {
    timeout: ML_SERVICE_TIMEOUT_MS,
  });
  return response.data;
};

module.exports = { runMLAnalysis };
