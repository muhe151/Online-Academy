
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import User from '../models/User.js';
import KnowledgeEntry from '../models/KnowledgeEntry.js';
import { auth } from '../middleware/auth.js';
import cloudinary from '../config/cloudinary.js';
import { sendAccountNotification } from '../services/email.js';

const r = Router();

const sign = user => jwt.sign(
  { sub: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

const safeDocument = doc => doc
  ? { id: doc.id, originalName: doc.originalName, size: doc.size }
  : null;

const safeApplication = details => details ? {
  phone: details.phone,
  city: details.city,
  specialization: details.specialization,
  subjects: details.subjects,
  experienceYears: details.experienceYears,
  highestEducation: details.highestEducation,
  languages: details.languages,
  bio: details.bio,
  motivation: details.motivation,
  availability: details.availability,
  portfolioUrl: details.portfolioUrl,
  cv: safeDocument(details.cv),
  certificates: (details.certificates || []).map(safeDocument),
} : null;

const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  language: user.language,
  interfaceLanguage: user.interfaceLanguage || user.language || 'English',
  country: user.country,
  bio: user.bio || '',
  avatar: user.avatar || '',
  teacherApplication: user.teacherApplication,
  teacherApplicationDetails: safeApplication(user.teacherApplicationDetails),
});

const profileImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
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

const uploadToCloudinary = buffer => new Promise((resolve, reject) => {
  const missingSettings = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
    .filter(key => !process.env[key]);

  if (missingSettings.length) {
    const error = new Error(`Missing Cloudinary settings: ${missingSettings.join(', ')}.`);
    error.status = 503;
    error.publicMessage = `Profile photo storage is not configured. Set ${missingSettings.join(', ')} on the backend.`;
    return reject(error);
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  cloudinary.uploader.upload_stream(
    {
      folder: 'daloonline/profiles',
      public_id: randomUUID(),
      resource_type: 'image',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    },
    (error, result) => {
      if (error) {
        error.status = 502;
        error.publicMessage = 'Cloudinary could not store this profile photo. Check the Cloudinary credentials and try again.';
        return reject(error);
      }
      resolve(result);
    }
  ).end(buffer);
});

r.post('/register', async (req, res, next) => {
  try {
    let { name, email, password, country, language } = req.body;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({
        message: 'Name, valid email, and password of at least 8 characters are required.',
      });
    }

    email = email.trim().toLowerCase();

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: 'An account already exists for this email.',
      });
    }

    if (language) {
      const defaultLanguages = ['English', 'Afaan Oromo', 'Amharic', 'Arabic'];
      const configuredLanguage = await KnowledgeEntry.exists({ type: 'language', name: String(language).trim(), published: true });
      if (!defaultLanguages.includes(String(language).trim()) && !configuredLanguage) {
        return res.status(400).json({ message: 'Choose an active learning language.' });
      }
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      country,
      language,
      interfaceLanguage: language || 'English',
    });

    res.status(201).json({
      token: sign(user),
      user: publicUser(user),
    });
    void sendAccountNotification(user, 'Welcome to Dalo Academy', 'Welcome to Dalo Academy', 'Your account is ready. Sign in any time to continue learning.');
  } catch (error) {
    next(error);
  }
});

r.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: String(email || '').toLowerCase(),
    }).select('+password');

    if (!user || !await bcrypt.compare(password || '', user.password)) {
      return res.status(401).json({
        message: 'Email or password is incorrect.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'This account has been suspended.',
      });
    }

    res.json({
      token: sign(user),
      user: publicUser(user),
    });
    void sendAccountNotification(user, 'New sign-in to your Dalo Academy account', 'A new sign-in was detected', 'Your Dalo Academy account was just signed into. If this was you, no action is needed.');
  } catch (error) {
    next(error);
  }
});

r.post('/oauth/:provider', async (req, res, next) => {
  try {
    const { provider } = req.params;
    const credential = String(req.body.credential || '');
    if (!['google', 'facebook'].includes(provider) || !credential) {
      return res.status(400).json({ message: 'Choose Google or Facebook and try again.' });
    }

    let identity;
    if (provider === 'google') {
      if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ message: 'Google sign-in is not configured yet.' });
      const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      const payload = response.ok ? await response.json() : null;
      if (!payload || payload.aud !== process.env.GOOGLE_CLIENT_ID || payload.email_verified !== 'true') {
        return res.status(401).json({ message: 'Google could not verify this account. Try again.' });
      }
      identity = { id: payload.sub, email: payload.email, name: payload.name || payload.email.split('@')[0], avatar: payload.picture || '' };
    } else {
      const appId = process.env.FACEBOOK_APP_ID;
      const appSecret = process.env.FACEBOOK_APP_SECRET;
      if (!appId || !appSecret) return res.status(503).json({ message: 'Facebook sign-in is not configured yet.' });
      const appToken = `${appId}|${appSecret}`;
      const debugResponse = await fetch(`https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(credential)}&access_token=${encodeURIComponent(appToken)}`);
      const debug = debugResponse.ok ? await debugResponse.json() : null;
      if (!debug?.data?.is_valid || debug.data.app_id !== appId) return res.status(401).json({ message: 'Facebook could not verify this account. Try again.' });
      const profileResponse = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${encodeURIComponent(credential)}`);
      const profile = profileResponse.ok ? await profileResponse.json() : null;
      if (!profile?.id || !profile.email) return res.status(400).json({ message: 'Facebook did not provide an email address. Use email and password instead.' });
      identity = { id: profile.id, email: profile.email, name: profile.name || profile.email.split('@')[0], avatar: profile.picture?.data?.url || '' };
    }

    const providerField = provider === 'google' ? 'googleId' : 'facebookId';
    let user = await User.findOne({ [providerField]: identity.id });
    let created = false;
    if (!user) {
      user = await User.findOne({ email: identity.email.toLowerCase() });
      if (user) {
        user[providerField] = identity.id;
        user.emailVerified = true;
        if (!user.avatar && identity.avatar) user.avatar = identity.avatar;
        await user.save();
      } else {
        user = await User.create({ name: identity.name, email: identity.email, [providerField]: identity.id, password: '', emailVerified: true, avatar: identity.avatar });
        created = true;
      }
    }
    if (user.status !== 'active') return res.status(403).json({ message: 'This account has been suspended.' });
    res.json({ token: sign(user), user: publicUser(user) });
    void sendAccountNotification(user, created ? 'Welcome to Dalo Academy' : 'New sign-in to your Dalo Academy account', created ? 'Welcome to Dalo Academy' : 'A new sign-in was detected', created ? 'Your account is ready. Sign in any time to continue learning.' : 'Your Dalo Academy account was just signed into. If this was you, no action is needed.');
  } catch (error) {
    next(error);
  }
});

r.get('/me', auth, async (req, res, next) => {
  try {
    if (req.user.teacherApplication === 'approved' && req.user.role === 'student') {
      req.user.role = 'teacher';
      await req.user.save();
    }

    res.json({ user: publicUser(req.user) });
  } catch (error) {
    next(error);
  }
});

r.delete('/profile/avatar', auth, async (req, res, next) => {
  try {
    req.user.avatar = '';
    await req.user.save();

    res.json({
      user: publicUser(req.user),
      message: 'Profile photo removed.',
    });
  } catch (error) {
    next(error);
  }
});

r.put('/profile', auth, (req, res, next) => {
  profileImageUpload.single('avatar')(req, res, error => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') error.status = 413;
      return next(error);
    }
    next();
  });
}, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const country = String(req.body.country || '').trim();
    const bio = String(req.body.bio || '').trim();
    const language = String(req.body.language || 'English').trim();
    const interfaceLanguage = String(req.body.interfaceLanguage || language).trim();

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        message: 'Name must be between 2 and 100 characters.',
      });
    }

    if (country.length < 2 || country.length > 80) {
      return res.status(400).json({
        message: 'Country must be between 2 and 80 characters.',
      });
    }

    if (bio.length > 500) {
      return res.status(400).json({
        message: 'About you must be 500 characters or fewer.',
      });
    }

    const defaultLanguages = ['English', 'Afaan Oromo', 'Amharic', 'Arabic'];
    const configuredLanguage = await KnowledgeEntry.exists({ type: 'language', name: language, published: true });
    if (language.length > 100 || (!defaultLanguages.includes(language) && !configuredLanguage)) {
      return res.status(400).json({
        message: 'Choose a supported account language.',
      });
    }

    const configuredInterfaceLanguage = defaultLanguages.includes(interfaceLanguage)
      || await KnowledgeEntry.exists({ type: 'language', name: interfaceLanguage, published: true });
    if (interfaceLanguage.length > 100 || !configuredInterfaceLanguage) {
      return res.status(400).json({ message: 'Choose an active interface language.' });
    }

    let uploadedImageUrl = '';

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      uploadedImageUrl = result.secure_url;
    }

    req.user.name = name;
    req.user.country = country;
    req.user.language = language;
    req.user.interfaceLanguage = interfaceLanguage;
    req.user.bio = bio;

    if (uploadedImageUrl) {
      req.user.avatar = uploadedImageUrl;
    } else if (req.body.removeAvatar === 'true') {
      req.user.avatar = '';
    }

    await req.user.save();

    res.json({
      user: publicUser(req.user),
      message: 'Profile updated.',
    });
  } catch (error) {
    next(error);
  }
});

export default r;
