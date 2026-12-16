const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Applied', 'Interviewing', 'Interview Offer', 'Job Offer', 'Offer', 'Rejected'],
    default: 'Applied' 
  },
  interviewRound: { type: String, default: 'None' },
  // 👇 NEW: Track which round they were rejected in
  rejectionRound: { type: String, default: 'None' }, 
  dateApplied: { type: Date, default: Date.now },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);