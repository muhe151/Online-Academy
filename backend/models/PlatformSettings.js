import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'public-site' },
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' },
    telegram: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    x: { type: String, default: '' },
  },
  homeImages: {
    hero: { storageName: { type: String, default: '' }, mimetype: { type: String, default: '' }, originalName: { type: String, default: '' }, cloudinaryId: { type: String, default: '' }, cloudinaryUrl: { type: String, default: '' } },
    courseCover: { storageName: { type: String, default: '' }, mimetype: { type: String, default: '' }, originalName: { type: String, default: '' }, cloudinaryId: { type: String, default: '' }, cloudinaryUrl: { type: String, default: '' } },
  },
}, { timestamps: true });

export default mongoose.model('PlatformSettings', schema);
