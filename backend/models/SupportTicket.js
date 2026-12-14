import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true, maxlength: 100 },
  senderRole: { type: String, enum: ['student', 'teacher', 'admin'], required: true },
  text: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });

const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null, index: true },
  category: { type: String, enum: ['complaint', 'course-question', 'technical', 'payment', 'other'], default: 'other' },
  subject: { type: String, required: true, trim: true, maxlength: 160 },
  status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open', index: true },
  messages: { type: [messageSchema], default: [] },
}, { timestamps: true });

schema.index({ updatedAt: -1 });
export default mongoose.model('SupportTicket', schema);
