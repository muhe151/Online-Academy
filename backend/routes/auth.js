import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const r = Router();
const sign = user => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const safeDocument = doc => doc ? { id: doc.id, originalName: doc.originalName, size: doc.size } : null;
const safeApplication = details => details ? {
  phone: details.phone, city: details.city, specialization: details.specialization,
  subjects: details.subjects, experienceYears: details.experienceYears,
  highestEducation: details.highestEducation, languages: details.languages,
  bio: details.bio, motivation: details.motivation, availability: details.availability,
  portfolioUrl: details.portfolioUrl, cv: safeDocument(details.cv),
  certificates: (details.certificates || []).map(safeDocument),
} : null;
const publicUser = user => ({
  id: user._id, name: user.name, email: user.email, role: user.role,
  language: user.language, country: user.country, bio: user.bio || '', avatar: user.avatar || '',
  teacherApplication: user.teacherApplication,
  teacherApplicationDetails: safeApplication(user.teacherApplicationDetails),
});
const profileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads/profile');
const profileImageUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, callback) => {
      fs.mkdirSync(profileDir, { recursive: true });
      callback(null, profileDir);
    },
    filename: (req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const valid = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)
      && ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    if (!valid) {
      const error = new Error('Choose a JPG, PNG, or WebP profile image.');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

r.post('/register', async (req, res, next) => {
  try {
    let { name, email, password, country, language } = req.body;
    if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, valid email, and password of at least 8 characters are required.' });
    email = email.trim().toLowerCase();
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account already exists for this email.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), country, language });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

r.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !await bcrypt.compare(password || '', user.password)) return res.status(401).json({ message: 'Email or password is incorrect.' });
    if (user.status !== 'active') return res.status(403).json({ message: 'This account has been suspended.' });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

r.get('/me', auth, async (req, res, next) => {
  try {
    if (req.user.teacherApplication === 'approved' && req.user.role === 'student') {
      req.user.role = 'teacher';
      await req.user.save();
    }
    res.json({ user: publicUser(req.user) });
  } catch (error) { next(error); }
});

r.delete('/profile/avatar', auth, async (req, res, next) => {
  try {
    const previousAvatar = req.user.avatar;
    req.user.avatar = '';
    await req.user.save();
    if (previousAvatar && /^\/uploads\/profile\/[\da-f-]+\.(?:jpg|jpeg|png|webp)$/i.test(previousAvatar)) {
      await fs.promises.unlink(path.join(profileDir, path.basename(previousAvatar))).catch(() => {});
    }
    res.json({ user: publicUser(req.user), message: 'Profile photo removed.' });
  } catch (error) { next(error); }
});

r.put('/profile', auth, (req, res, next) => profileImageUpload.single('avatar')(req, res, error => {
  if (error) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    if (error.code === 'LIMIT_FILE_SIZE') error.status = 413;
    return next(error);
  }
  next();
}), async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const country = String(req.body.country || '').trim();
    const bio = String(req.body.bio || '').trim();
    const language = String(req.body.language || 'English');
    const reject = (message) => {
      if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message });
    };
    if (name.length < 2 || name.length > 100) return reject('Name must be between 2 and 100 characters.');
    if (country.length < 2 || country.length > 80) return reject('Country must be between 2 and 80 characters.');
    if (bio.length > 500) return reject('About you must be 500 characters or fewer.');
    if (!['English', 'Afaan Oromo', 'Amharic', 'Arabic'].includes(language)) return reject('Choose a supported account language.');

    const previousAvatar = req.user.avatar;
    req.user.name = name;
    req.user.country = country;
    req.user.language = language;
    req.user.bio = bio;
    if (req.file) req.user.avatar = `/uploads/profile/${path.basename(req.file.filename)}`;
    else if (req.body.removeAvatar === 'true') req.user.avatar = '';
    await req.user.save();

    if (previousAvatar && previousAvatar !== req.user.avatar && /^\/uploads\/profile\/[\da-f-]+\.(?:jpg|jpeg|png|webp)$/i.test(previousAvatar)) {
      fs.promises.unlink(path.join(profileDir, path.basename(previousAvatar))).catch(() => {});
    }
    res.json({ user: publicUser(req.user), message: 'Profile updated.' });
  } catch (error) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    next(error);
  }
});

export default r;
