import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, default: '', trim: true, maxlength: 1000 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null, index: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  inviteCode: { type: String, required: true, unique: true },
  roomName: { type: String, required: true, unique: true },
  privacy: { type: String, enum: ['private', 'course'], default: 'private', index: true },
  status: { type: String, enum: ['active'], default: 'active', index: true },
  lastActivityAt: { type: Date, default: Date.now },
}, { timestamps: true });

schema.index({ creator: 1, status: 1 });
schema.index({ members: 1, status: 1 });

export default mongoose.model('StudyRoom', schema);
