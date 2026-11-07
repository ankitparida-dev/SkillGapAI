const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  atsScore: { type: Number, required: true },
  matchScore: { type: Number, required: true },
  matchedRole: { type: String, required: true },
  skillsFound: [{ type: String }],
  githubVerified: [{ type: String }], // <-- Added
  skillGaps: [{ type: String }],
  roadmap: [{ type: Object }],
  githubUsername: { type: String },   // <-- Added
  githubStats: { type: Object }       // <-- Added (Stores repos, stars, followers, topRepos)
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);