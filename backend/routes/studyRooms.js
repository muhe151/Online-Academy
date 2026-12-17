import { Router } from 'express';
import { randomBytes, randomUUID } from 'node:crypto';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import StudyRoom from '../models/StudyRoom.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { allow } from '../middleware/auth.js';

const r = Router();

const livekitConfigured = () => Boolean(
  process.env.LIVEKIT_URL?.trim()
  && process.env.LIVEKIT_API_KEY?.trim()
  && process.env.LIVEKIT_API_SECRET?.trim()
);

function livekitHttpUrl() {
  const url = new URL(process.env.LIVEKIT_URL);
  if (url.protocol === 'wss:') url.protocol = 'https:';
  else if (url.protocol === 'ws:') url.protocol = 'http:';
  return url.toString().replace(/\/$/, '');
}

function serviceClient() {
  if (!livekitConfigured()) {
    const error = new Error('LiveKit is not configured.');
    error.status = 503;
    throw error;
  }
  return new RoomServiceClient(livekitHttpUrl(), process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET);
}

async function removeLiveKitRoom(roomName) {
  if (!livekitConfigured()) return;
  const client = serviceClient();
  const rooms = await client.listRooms([roomName]);
  if (rooms.length) await client.deleteRoom(roomName);
}

async function eligibleForCourse(user, courseId) {
  if (!courseId) return false;
  const course = await Course.findById(courseId).select('teacher');
  if (!course) return false;
  if (user.role === 'admin' || (user.role === 'teacher' && String(course.teacher) === String(user._id))) return true;
  return user.role === 'student' && Boolean(await Enrollment.exists({
    student: user._id,
    course: courseId,
    status: { $in: ['active', 'completed'] },
  }));
}

async function canAccess(user, room) {
  if (user.role === 'admin' || String(room.creator) === String(user._id)) return true;
  if (room.members.some(member => String(member) === String(user._id))) return true;
  if (room.privacy === 'course') return eligibleForCourse(user, room.course?._id || room.course);
  return false;
}

function exposeRoom(room, activeParticipants = 0) {
  const result = room.toObject();
  result.activeParticipants = activeParticipants;
  return result;
}

r.get('/', async (req, res, next) => {
  try {
    let query = { status: 'active' };
    if (req.user.role === 'admin') {
      // Administrators can moderate every active study room.
    } else if (req.user.role === 'teacher') {
      const courses = await Course.find({ teacher: req.user._id }).distinct('_id');
      query = { ...query, $or: [{ creator: req.user._id }, { members: req.user._id }, { privacy: 'course', course: { $in: courses } }] };
    } else {
      const courses = await Enrollment.find({ student: req.user._id, status: { $in: ['active', 'completed'] } }).distinct('course');
      query = { ...query, $or: [{ creator: req.user._id }, { members: req.user._id }, { privacy: 'course', course: { $in: courses } }] };
    }

    const rooms = await StudyRoom.find(query)
      .populate('creator', 'name avatar')
      .populate('course', 'title')
      .sort({ lastActivityAt: -1, createdAt: -1 })
      .limit(100);
    const client = livekitConfigured() ? serviceClient() : null;
    const data = await Promise.all(rooms.map(async room => {
      let count = 0;
      if (client) {
        try { count = (await client.listParticipants(room.roomName)).length; } catch { /* An empty LiveKit room is still a saved study room. */ }
      }
      const item = exposeRoom(room, count);
      const isMember = room.members.some(member => String(member?._id || member) === String(req.user._id));
      if (String(room.creator?._id || room.creator) !== String(req.user._id) && !isMember && req.user.role !== 'admin') delete item.inviteCode;
      return item;
    }));
    res.json({ data });
  } catch (error) {
    next(error);
  }
});

r.post('/', allow('student', 'teacher', 'admin'), async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const privacy = req.body.privacy === 'course' ? 'course' : 'private';
    const courseId = req.body.courseId || null;
    if (title.length < 3 || title.length > 100) return res.status(400).json({ message: 'Study room name must be 3–100 characters.' });
    if (description.length > 1000) return res.status(400).json({ message: 'Description must be 1,000 characters or fewer.' });
    if (privacy === 'course' && !courseId) return res.status(400).json({ message: 'Choose a course for a course study room.' });
    if (courseId && !await eligibleForCourse(req.user, courseId)) return res.status(403).json({ message: 'You must be enrolled in or manage this course to associate a study room.' });

    const room = await StudyRoom.create({
      title,
      description,
      course: courseId,
      creator: req.user._id,
      members: [req.user._id],
      inviteCode: randomBytes(8).toString('hex').toUpperCase(),
      roomName: `study-${randomUUID()}`,
      privacy,
      lastActivityAt: new Date(),
    });
    res.status(201).json({ data: room, message: 'Study room created. It will remain available until you or an administrator deletes it.' });
  } catch (error) {
    next(error);
  }
});

r.post('/join', allow('student', 'teacher', 'admin'), async (req, res, next) => {
  try {
    const inviteCode = String(req.body.inviteCode || '').trim().toUpperCase();
    if (!inviteCode) return res.status(400).json({ message: 'Enter a study room invite code.' });
    const room = await StudyRoom.findOne({ inviteCode, status: 'active' });
    if (!room) return res.status(404).json({ message: 'Study room invite code was not found.' });
    if (room.course && !await eligibleForCourse(req.user, room.course)) return res.status(403).json({ message: 'You must be enrolled in this course to join the study room.' });
    room.members.addToSet(req.user._id);
    room.lastActivityAt = new Date();
    await room.save();
    res.json({ data: room, message: 'You joined the study room.' });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/token', async (req, res, next) => {
  try {
    const room = await StudyRoom.findOne({ _id: req.params.id, status: 'active' }).populate('course', 'teacher');
    if (!room) return res.status(404).json({ message: 'Study room not found.' });
    if (!await canAccess(req.user, room)) return res.status(403).json({ message: 'Join this study room with an invite code or enroll in its course first.' });
    if (room.course && !await eligibleForCourse(req.user, room.course._id)) return res.status(403).json({ message: 'You are no longer eligible to join this course study room.' });
    if (!livekitConfigured()) return res.status(503).json({ message: 'LiveKit is not configured for study rooms yet.' });

    const token = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
      identity: String(req.user._id),
      name: req.user.name,
      metadata: JSON.stringify({ avatar: req.user.avatar || '', role: req.user.role }),
      ttl: '2h',
    });
    token.addGrant({ roomJoin: true, room: room.roomName, canPublish: true, canSubscribe: true });
    room.lastActivityAt = new Date();
    await room.save();
    res.json({ url: process.env.LIVEKIT_URL, token: await token.toJwt(), room: room.roomName, classroomId: room._id, role: 'student', identity: String(req.user._id), sessionType: 'study-room' });
  } catch (error) {
    next(error);
  }
});

r.delete('/:id', async (req, res, next) => {
  try {
    const room = await StudyRoom.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Study room not found.' });
    if (req.user.role !== 'admin' && String(room.creator) !== String(req.user._id)) return res.status(403).json({ message: 'Only the room creator or an administrator may delete this study room.' });
    await removeLiveKitRoom(room.roomName);
    await room.deleteOne();
    res.json({ message: 'Study room deleted.' });
  } catch (error) {
    next(error);
  }
});

export default r;
