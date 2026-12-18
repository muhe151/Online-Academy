import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true, maxlength: 2000 },
  type: { type: String, enum: ['writing', 'choice', 'blank'], default: 'writing' },
  options: { type: [String], default: [] },
  correctAnswer: { type: String, default: '', select: false },
  points: { type: Number, default: 1, min: 0.1, max: 100 },
});

const schema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: '', maxlength: 5000 },
  kind: { type: String, enum: ['assignment', 'exam'], required: true },
  questions: { type: [questionSchema], default: [] },
  dueAt: Date,
  points: { type: Number, default: 100, min: 1, max: 1000 },
  passPercent: { type: Number, min: 1, max: 100 },
  published: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Assessment', schema);
