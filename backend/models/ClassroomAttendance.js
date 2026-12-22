import mongoose from 'mongoose';
const sessionSchema = new mongoose.Schema({ joinedAt: { type: Date, required: true, default: Date.now }, leftAt: { type: Date, default: null } }, { _id: false });
const schema = new mongoose.Schema({ classroom: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true, index: true }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true }, student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, sessions: { type: [sessionSchema], default: [] } }, { timestamps: true });
schema.index({ classroom: 1, student: 1 }, { unique: true });
export default mongoose.model('ClassroomAttendance', schema);
