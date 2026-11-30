const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Applied', 'Interviewing', 'Offer', 'Rejected'], 
    default: 'Applied' 
  },
  // 👇 NEW: Track the specific interview round
  interviewRound: { 
    type: String, 
    default: 'None' // e.g., "Round 1", "Round 2", "HR Round"
  },
  dateApplied: { type: Date, default: Date.now },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);