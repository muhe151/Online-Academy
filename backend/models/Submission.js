import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  answers: [{ question: { type: mongoose.Schema.Types.ObjectId, required: true }, text: { type: String, maxlength: 20000 } }],
  submittedAt: { type: Date, default: Date.now },
  score: { type: Number, min: 0 },
  autoScore: { type: Number, min: 0, default: 0 },
  maxAutoScore: { type: Number, min: 0, default: 0 },
  pendingManual: { type: Boolean, default: false },
  feedback: { type: String, default: '', maxlength: 5000 },
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt: Date,
}, { timestamps: true });
schema.index({ assessment: 1, student: 1 }, { unique: true });

export default mongoose.model('Submission', schema);
