import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { uploadPath } from './config/uploads.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import platformRoutes from './routes/platform.js';
import Message from './models/Message.js';
import User from './models/User.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.CORS_ORIGINS || process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173');
}
const originAllowed = origin => !origin || allowedOrigins.includes(origin.replace(/\/$/, ''));
const corsOptions = {
  origin(origin, callback) {
    callback(originAllowed(origin) ? null : new Error('Origin is not allowed by CORS.'), originAllowed(origin));
  },
  credentials: true,
};

if (process.env.NODE_ENV === 'production') {
  const missing = [];
  if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) missing.push('JWT_SECRET (at least 32 characters)');
  if (!allowedOrigins.length) missing.push('CORS_ORIGINS');
  if (!process.env.UPLOAD_DIR) missing.push('UPLOAD_DIR (persistent mounted storage path)');
  if (allowedOrigins.some(origin => {
    try { return new URL(origin).protocol !== 'https:'; }
    catch { return true; }
  })) missing.push('CORS_ORIGINS (valid HTTPS origins only)');
  if (missing.length) throw new Error(`Missing production configuration: ${missing.join(', ')}`);
}

const io = new Server(server, {
  cors: corsOptions,
  allowRequest: (request, callback) => callback(null, originAllowed(request.headers.origin)),
});
app.set('io', io);
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/uploads/profile', express.static(uploadPath('profile'), {
  index: false,
  dotfiles: 'deny',
  setHeaders: res => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=86400');
  },
}));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Dalo Academy API' }));
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/platform', platformRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  res.status(status).json({ message: err.publicMessage || (status < 500 ? err.message : 'Something went wrong.') });
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub).select('name status role');
    if (!user || user.status !== 'active') return next(new Error('Account unavailable'));
    socket.user = { sub: String(user._id), name: user.name, role: user.role };
    next();
  } catch {
    next(new Error('Invalid session'));
  }
});

io.on('connection', socket => {
  socket.join('public');
  socket.join('user:' + socket.user.sub);
  if (socket.user.role === 'admin') socket.join('admins');
  let lastMessage = 0;
  socket.on('public-message', async (text, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) return reply({ error: 'Message must contain 1–1000 characters.' });
    if (Date.now() - lastMessage < 800) return reply({ error: 'You are sending messages too quickly.' });
    lastMessage = Date.now();
    try {
      const active = await User.exists({ _id: socket.user.sub, status: 'active' });
      if (!active) {
        reply({ error: 'Account unavailable.' });
        socket.disconnect(true);
        return;
      }
      const message = await Message.create({ room: 'public', sender: socket.user.sub, senderName: socket.user.name, text: text.trim() });
      const payload = { id: message._id, senderName: socket.user.name, text: message.text, createdAt: message.createdAt };
      io.to('public').emit('public-message', payload);
      reply({ ok: true, id: message._id });
    } catch (error) {
      console.error('Public chat message failed:', error.message);
      reply({ error: 'Message could not be saved.' });
    }
  });
});


const port = process.env.PORT || 5000;

// Reuse the database connection between serverless requests.
let dbPromise;

const ensureDB = async () => {
  if (!dbPromise) {
    dbPromise = connectDB().catch(error => {
      dbPromise = null;
      throw error;
    });
  }

  return dbPromise;
};

// Vercel serverless handler
export default async function handler(req, res) {
  try {
    await ensureDB();
    return app(req, res);
  } catch (error) {
    console.error('Backend initialization failed:', error.message);

    return res.status(500).json({
      message: 'Backend initialization failed.'
    });
  }
}

// Local development server
if (!process.env.VERCEL) {
  ensureDB()
    .then(() => {
      server.listen(port, () => {
        console.log(`Dalo API listening on ${port}`);
      });
    })
    .catch(error => {
      console.error('MongoDB connection failed:', error.message);
      process.exit(1);
    });
}
