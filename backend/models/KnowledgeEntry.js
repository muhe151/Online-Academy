import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['category', 'subject', 'language', 'program', 'curriculum', 'grade', 'textbook', 'chapter', 'module', 'topic', 'level', 'path', 'resource', 'announcement', 'gallery'],
    index: true,
  },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: '', trim: true, maxlength: 4000 },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgeEntry', default: null, index: true },
  country: { type: String, default: '', trim: true, maxlength: 100 },
  url: { type: String, default: '', trim: true, maxlength: 1000 },
  image: { type: String, default: '', trim: true, maxlength: 1000 },
  textSize: { type: Number, default: 16, min: 12, max: 28 },
  asset: {
    storageName: { type: String, default: '' },
    originalName: { type: String, default: '' },
    mimetype: { type: String, default: '' },
    size: { type: Number, default: 0 },
    cloudinaryId: { type: String, default: '' },
    cloudinaryFormat: { type: String, default: '' },
  },
  published: { type: Boolean, default: true, index: true },
  order: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

schema.index({ type: 1, name: 1, parent: 1 }, { unique: true });

export default mongoose.model('KnowledgeEntry', schema);
