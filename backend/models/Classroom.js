import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', trim: true, maxlength: 2000 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  roomName: { type: String, required: true, unique: true },
  startsAt: { type: Date, required: true, index: true },
  endsAt: { type: Date },
  timeZone: { type: String, default: 'Africa/Addis_Ababa' },
  maxParticipants: { type: Number, min: 2, max: 500, default: 40 },
  status: { type: String, enum: ['scheduled', 'live', 'ended', 'completed', 'cancelled'], default: 'scheduled', index: true },
}, { timestamps: true });

schema.index({ course: 1, startsAt: 1, status: 1 });

export default mongoose.model('Classroom', schema);
