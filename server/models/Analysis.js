const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  atsScore: { type: Number, required: true },
  matchScore: { type: Number, required: true },
  matchedRole: { type: String, required: true },
  topRecommendations: [{ type: Object }],
  topMatches: [{ type: Object }],
  predictedRoleFamily: { type: String },
  hireBand: { type: String },
  confidencePct: { type: Number },
  needsReview: { type: Boolean },
  skillsFound: [{ type: String }],
  githubVerified: [{ type: String }],
  skillGaps: [{ type: String }],
  roadmap: [{ type: Object }],
  githubUsername: { type: String },
  githubStats: { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);