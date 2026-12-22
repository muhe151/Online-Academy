import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import Classroom from '../models/Classroom.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import ClassroomAttendance from '../models/ClassroomAttendance.js';
import { allow } from '../middleware/auth.js';

const r = Router();

const livekitHttpUrl = () => {
  const url = new URL(process.env.LIVEKIT_URL);
  if (url.protocol === 'wss:') url.protocol = 'https:';
  else if (url.protocol === 'ws:') url.protocol = 'http:';
  return url.toString().replace(/\/$/, '');
};

const livekitConfigured = () => Boolean(
  process.env.LIVEKIT_URL?.trim()
  && process.env.LIVEKIT_API_KEY?.trim()
  && process.env.LIVEKIT_API_SECRET?.trim()
);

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

function timezoneIsValid(timeZone) {
  try {
    new Intl.DateTimeFormat('en', { timeZone }).format();
    return true;
  } catch {
    return false;
  }
}

function parseSchedule(body, current = {}) {
  const title = String(body.title ?? current.title ?? '').trim();
  const description = String(body.description ?? current.description ?? '').trim();
  const timeZone = String(body.timeZone ?? current.timeZone ?? 'Africa/Addis_Ababa').trim();
  const startsAt = new Date(body.startsAt ?? current.startsAt);
  const endsAt = new Date(body.endsAt ?? current.endsAt);
  const maxParticipants = Number(body.maxParticipants ?? current.maxParticipants ?? 40);

  if (title.length < 3 || title.length > 120) return { error: 'Classroom title must be 3–120 characters.' };
  if (description.length > 2000) return { error: 'Description must be 2,000 characters or fewer.' };
  if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime())) return { error: 'Choose a valid start and end date and time.' };
  if (endsAt <= startsAt) return { error: 'The classroom end time must be after its start time.' };
  if (!timezoneIsValid(timeZone)) return { error: 'Choose a valid time zone.' };
  if (!Number.isInteger(maxParticipants) || maxParticipants < 2 || maxParticipants > 500) return { error: 'Maximum participants must be between 2 and 500.' };

  return { value: { title, description, startsAt, endsAt, timeZone, maxParticipants } };
}

async function ownsCourse(user, course) {
  if (user.role === 'admin') return true;
  return user.role === 'teacher' && String(course.teacher) === String(user._id);
}

async function canManage(user, classroom) {
  if (user.role === 'admin') return true;
  const course = classroom.course?._id ? classroom.course : await Course.findById(classroom.course).select('teacher');
  return Boolean(course && await ownsCourse(user, course));
}

async function updateScheduledStatuses() {
  const now = new Date();
  await Classroom.updateMany({ status: { $in: ['scheduled', 'live'] }, endsAt: { $lte: now } }, { $set: { status: 'ended' } });
  await Classroom.updateMany({ status: 'scheduled', startsAt: { $lte: now }, $or: [{ endsAt: { $gt: now } }, { endsAt: { $exists: false } }] }, { $set: { status: 'live' } });
}

async function findConflict(courseId, startsAt, endsAt, excludedId = null) {
  const query = {
    course: courseId,
    status: { $in: ['scheduled', 'live'] },
    $or: [
      { startsAt: { $lt: endsAt }, endsAt: { $gt: startsAt } },
      { startsAt: { $gte: startsAt, $lt: endsAt }, endsAt: { $exists: false } },
      { startsAt },
    ],
  };
  if (excludedId) query._id = { $ne: excludedId };
  return Classroom.findOne(query);
}

r.post('/', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.body.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    if (!await ownsCourse(req.user, course)) return res.status(403).json({ message: 'You can only schedule a classroom for a course you manage.' });

    const schedule = parseSchedule(req.body);
    if (schedule.error) return res.status(400).json({ message: schedule.error });
    if (schedule.value.startsAt <= new Date()) return res.status(400).json({ message: 'Choose a future classroom start time.' });

    const conflict = await findConflict(course._id, schedule.value.startsAt, schedule.value.endsAt);
    if (conflict) return res.status(409).json({ message: 'This course already has a classroom scheduled during that time.' });

    const classroom = await Classroom.create({
      ...schedule.value,
      course: course._id,
      teacher: course.teacher || req.user._id,
      roomName: `dalo-${randomUUID()}`,
    });
    res.status(201).json({ data: classroom, message: 'Classroom scheduled.' });
  } catch (error) {
    next(error);
  }
});

r.get('/', async (req, res, next) => {
  try {
    await updateScheduledStatuses();
    let query = {};
    if (req.user.role === 'student') {
      const enrolledCourses = await Enrollment.find({ student: req.user._id, status: { $in: ['active', 'completed'] } }).distinct('course');
      query.course = { $in: enrolledCourses };
    } else if (req.user.role === 'teacher') {
      const ownCourses = await Course.find({ teacher: req.user._id }).distinct('_id');
      query.course = { $in: ownCourses };
    }

    const classrooms = await Classroom.find(query)
      .populate('course', 'title')
      .populate('teacher', 'name avatar')
      .sort({ startsAt: 1, createdAt: 1 });
    res.json({ data: classrooms });
  } catch (error) {
    next(error);
  }
});

r.patch('/:id', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'title teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only manage classrooms for a course you manage.' });
    if (classroom.status !== 'scheduled') return res.status(409).json({ message: 'Only upcoming classrooms can be edited.' });

    if (req.body.status === 'cancelled') {
      classroom.status = 'cancelled';
      await classroom.save();
      return res.json({ data: classroom, message: 'Classroom cancelled.' });
    }

    const schedule = parseSchedule(req.body, classroom);
    if (schedule.error) return res.status(400).json({ message: schedule.error });
    if (schedule.value.startsAt <= new Date()) return res.status(400).json({ message: 'Choose a future classroom start time.' });
    const conflict = await findConflict(classroom.course._id, schedule.value.startsAt, schedule.value.endsAt, classroom._id);
    if (conflict) return res.status(409).json({ message: 'This course already has a classroom scheduled during that time.' });

    Object.assign(classroom, schedule.value);
    await classroom.save();
    res.json({ data: classroom, message: 'Classroom updated.' });
  } catch (error) {
    next(error);
  }
});

r.delete('/:id', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'title teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only delete classrooms for a course you manage.' });
    await removeLiveKitRoom(classroom.roomName);
    await classroom.deleteOne();
    res.json({ message: 'Classroom deleted.' });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/token', async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'title teacher');
    if (!classroom || ['ended', 'completed', 'cancelled'].includes(classroom.status)) return res.status(404).json({ message: 'Classroom is not available.' });
    if (classroom.endsAt && classroom.endsAt <= new Date()) {
      classroom.status = 'ended';
      await classroom.save();
      return res.status(404).json({ message: 'This classroom has ended.' });
    }
    if (req.user.role === 'student' && !await Enrollment.exists({ student: req.user._id, course: classroom.course._id, status: { $in: ['active', 'completed'] } })) {
      return res.status(403).json({ message: 'Enroll in this course to join the classroom.' });
    }
    if (req.user.role === 'teacher' && !await ownsCourse(req.user, classroom.course)) return res.status(403).json({ message: 'Only the course teacher may join as host.' });

    const client = serviceClient();
    const existingRooms = await client.listRooms([classroom.roomName]);
    if (!existingRooms.length) {
      try {
        await client.createRoom({ name: classroom.roomName, maxParticipants: classroom.maxParticipants || 40 });
      } catch (createError) {
        const retryRooms = await client.listRooms([classroom.roomName]).catch(() => []);
        if (!retryRooms.length) throw createError;
      }
    }

    const token = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
      identity: String(req.user._id),
      name: req.user.name,
      metadata: JSON.stringify({ avatar: req.user.avatar || '', role: req.user.role }),
      ttl: '2h',
    });
    token.addGrant({ roomJoin: true, room: classroom.roomName, canPublish: true, canSubscribe: true });
    classroom.status = 'live';
    await classroom.save();
    if (req.user.role === 'student') await ClassroomAttendance.findOneAndUpdate({ classroom: classroom._id, student: req.user._id }, { $setOnInsert: { classroom: classroom._id, course: classroom.course._id, student: req.user._id }, $push: { sessions: { joinedAt: new Date() } } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    res.json({ url: process.env.LIVEKIT_URL, token: await token.toJwt(), room: classroom.roomName, classroomId: classroom._id, role: req.user.role, identity: String(req.user._id) });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/leave', async (req, res, next) => { try { const attendance = await ClassroomAttendance.findOne({ classroom: req.params.id, student: req.user._id }); if (!attendance) return res.status(404).json({ message: 'Attendance record not found.' }); const session = [...attendance.sessions].reverse().find(item => !item.leftAt); if (session) { session.leftAt = new Date(); await attendance.save(); } res.json({ ok: true }); } catch (error) { next(error); } });r.get('/:id/participants', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only moderate a classroom for a course you manage.' });
    const client = serviceClient();
    res.json({ data: await client.listParticipants(classroom.roomName) });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/participants/mute-all', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only manage a classroom for a course you manage.' });
    const client = serviceClient();
    const participants = await client.listParticipants(classroom.roomName);
    for (const participant of participants) {
      for (const track of participant.tracks.filter(item => String(item.type).toLowerCase().includes('audio'))) {
        await client.mutePublishedTrack(classroom.roomName, participant.identity, track.sid, true);
      }
    }
    res.json({ ok: true, message: 'All participant microphones were muted.' });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/participants/:identity/:action', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only moderate a classroom for a course you manage.' });
    if (!['mute', 'remove'].includes(req.params.action)) return res.status(400).json({ message: 'Unknown moderation action.' });
    const client = serviceClient();
    if (req.params.action === 'remove') {
      await client.removeParticipant(classroom.roomName, req.params.identity);
    } else {
      const participants = await client.listParticipants(classroom.roomName);
      const target = participants.find(participant => participant.identity === req.params.identity);
      if (!target) return res.status(404).json({ message: 'Participant not found.' });
      const audio = target.tracks.filter(track => String(track.type).toLowerCase().includes('audio'));
      for (const track of audio) await client.mutePublishedTrack(classroom.roomName, target.identity, track.sid, true);
    }
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

r.post('/:id/end', allow('teacher', 'admin'), async (req, res, next) => {
  try {
    const classroom = await Classroom.findById(req.params.id).populate('course', 'teacher');
    if (!classroom) return res.status(404).json({ message: 'Classroom not found.' });
    if (!await canManage(req.user, classroom)) return res.status(403).json({ message: 'You can only end a classroom for a course you manage.' });
    await removeLiveKitRoom(classroom.roomName);
    classroom.status = 'ended';
    await classroom.save();
    res.json({ data: classroom });
  } catch (error) {
    next(error);
  }
});

export default r;
