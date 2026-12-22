import { Router } from 'express';
import ExcelJS from 'exceljs';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Payment from '../models/Payment.js';
import Assessment from '../models/Assessment.js';
import Submission from '../models/Submission.js';
import Classroom from '../models/Classroom.js';
import ClassroomAttendance from '../models/ClassroomAttendance.js';
import SupportTicket from '../models/SupportTicket.js';

const router = Router();
const dateQuery = (from, to) => {
  const createdAt = {};
  if (from && Number.isFinite(new Date(from).getTime())) createdAt.$gte = new Date(from);
  if (to && Number.isFinite(new Date(to).getTime())) { const end = new Date(to); end.setHours(23, 59, 59, 999); createdAt.$lte = end; }
  return Object.keys(createdAt).length ? { createdAt } : {};
};
const id = value => String(value?._id || value || '');
const dateText = value => value ? new Date(value).toISOString() : '';

async function reportRows(user, kind, filters) {
  const { courseId, from, to, search = '' } = filters;
  const studentId = user.role === 'student' ? user._id : filters.studentId;
  const range = dateQuery(from, to);
  let rows = [];
  let allowedCourseIds;
  if (user.role === 'teacher') allowedCourseIds = await Course.find({ teacher: user._id }).distinct('_id');
  if (user.role === 'teacher' && courseId && !allowedCourseIds.some(item => id(item) === id(courseId))) {
    const error = new Error('You can only report on your assigned courses.'); error.status = 403; throw error;
  }
  const courseScope = user.role === 'teacher' ? { course: { $in: allowedCourseIds } } : {};
  const courseFilter = courseId ? { course: courseId } : {};
  const learnerFilter = studentId ? { student: studentId } : {};

  if (kind === 'students' || kind === 'teachers') {
    if (user.role !== 'admin') { const error = new Error('Only admins can view registration reports.'); error.status = 403; throw error; }
    const role = kind === 'students' ? 'student' : 'teacher';
    rows = (await User.find({ role, ...range }).select('name email status teacherApplication createdAt').sort({ createdAt: -1 }).limit(20000).lean()).map(item => ({ Name: item.name, Email: item.email, Status: item.status, ...(role === 'teacher' ? { 'Application status': item.teacherApplication } : {}), 'Registered at': dateText(item.createdAt) }));
  } else if (kind === 'courses') {
    if (user.role === 'student') { const error = new Error('Students can view their enrolled course reports.'); error.status = 403; throw error; }
    const query = { ...range, ...(user.role === 'teacher' ? { teacher: user._id } : {}), ...(courseId ? { _id: courseId } : {}) };
    const courses = await Course.find(query).populate('teacher', 'name').sort({ createdAt: -1 }).limit(20000).lean();
    const counts = await Enrollment.aggregate([{ $match: { course: { $in: courses.map(item => item._id) } } }, { $group: { _id: '$course', count: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } }]);
    const byCourse = new Map(counts.map(item => [id(item._id), item]));
    rows = courses.map(item => { const count = byCourse.get(id(item._id)) || {}; return { Course: item.title, Category: item.category, Teacher: item.teacher?.name || item.teacherName || 'Dalo Academy', Approval: item.approval, Published: item.published ? 'Yes' : 'No', Enrollments: count.count || 0, Completed: count.completed || 0, 'Created at': dateText(item.createdAt) }; });
  } else if (['enrollments', 'progress'].includes(kind)) {
    const query = { ...range, ...courseScope, ...courseFilter, ...learnerFilter, ...(user.role === 'student' ? { student: user._id } : {}) };
    const enrollments = await Enrollment.find(query).populate('student', 'name email').populate('course', 'title teacher lessons').sort({ enrolledAt: -1 }).limit(20000).lean();
    rows = enrollments.map(item => { const lessons = item.course?.lessons || [], completed = item.completedLessons?.length || 0; return { Student: item.student?.name || '', Email: item.student?.email || '', Course: item.course?.title || '', Status: item.status, Progress: lessons.length ? Math.min(100, Math.round(completed / lessons.length * 100)) : Number(item.progress) || 0, 'Lessons completed': completed, 'Lessons total': lessons.length, 'Enrolled at': dateText(item.enrolledAt || item.createdAt) }; });
  } else if (kind === 'payments') {
    const query = { ...range, ...learnerFilter, ...(user.role === 'student' ? { student: user._id } : {}), ...(user.role === 'admin' ? courseFilter : {}) };
    if (user.role === 'teacher') { const error = new Error('Teachers cannot view payment reports.'); error.status = 403; throw error; }
    const docs = await Payment.find(query).populate('student', 'name email').populate('course', 'title').select('student course amount currency method status reference createdAt verifiedAt').sort({ createdAt: -1 }).limit(20000).lean();
    rows = docs.map(item => ({ Student: item.student?.name || '', Email: item.student?.email || '', Course: item.course?.title || '', Amount: item.amount, Currency: item.currency, Method: item.method, Status: item.status, Reference: item.reference, 'Created at': dateText(item.createdAt), 'Verified at': dateText(item.verifiedAt) }));
  } else if (kind === 'assessments') {
    const teacherAssessmentIds = user.role === 'teacher' ? await Assessment.find({ course: { $in: allowedCourseIds } }).distinct('_id') : null;
    const docs = await Submission.find({ ...range, ...(user.role === 'student' ? { student: user._id } : {}), ...(studentId ? { student: studentId } : {}), ...(teacherAssessmentIds ? { assessment: { $in: teacherAssessmentIds } } : {}) }).populate('student', 'name email').populate({ path: 'assessment', select: 'title kind points course dueAt', populate: { path: 'course', select: 'title' } }).sort({ submittedAt: -1 }).limit(20000).lean();
    rows = docs.filter(item => item.assessment && (!courseId || id(item.assessment.course) === id(courseId))).map(item => ({ Student: item.student?.name || '', Email: item.student?.email || '', Course: item.assessment.course?.title || '', Assessment: item.assessment.title, Type: item.assessment.kind, Score: item.score ?? '', 'Total points': item.assessment.points, 'Manual review': item.pendingManual ? 'Pending' : 'Complete', 'Submitted at': dateText(item.submittedAt), Feedback: item.feedback || '' }));
  } else if (kind === 'attendance') {
    const query = { ...range, ...(user.role === 'student' ? { student: user._id } : {}), ...(studentId ? { student: studentId } : {}), ...(user.role === 'teacher' ? { course: { $in: allowedCourseIds } } : {}), ...courseFilter };
    const docs = await ClassroomAttendance.find(query).populate('student', 'name email').populate('course', 'title').populate('classroom', 'title startsAt status').sort({ createdAt: -1 }).limit(20000).lean();
    rows = docs.flatMap(record => (record.sessions || []).map((session, index) => ({ Student: record.student?.name || '', Email: record.student?.email || '', Course: record.course?.title || '', Classroom: record.classroom?.title || '', 'Session number': index + 1, 'Joined at': dateText(session.joinedAt), 'Left at': dateText(session.leftAt), 'Minutes attended': session.leftAt ? Math.max(0, Math.round((new Date(session.leftAt) - new Date(session.joinedAt)) / 60000)) : '' })));
  } else if (kind === 'classrooms') {
    const studentCourseIds = user.role === 'student' ? await Enrollment.find({ student: user._id, status: { $in: ['active', 'completed'] } }).distinct('course') : null;
    if (user.role === 'student' && courseId && !studentCourseIds.some(item => id(item) === id(courseId))) { const error = new Error('You can only view your enrolled course classrooms.'); error.status = 403; throw error; }
    const query = { ...range, ...(user.role === 'teacher' ? { teacher: user._id } : {}), ...(user.role === 'student' ? { course: { $in: studentCourseIds } } : {}), ...(courseId ? { course: courseId } : {}) };
    const docs = await Classroom.find(query).populate('course', 'title').populate('teacher', 'name').sort({ startsAt: -1 }).limit(20000).lean();
    const attendance = await ClassroomAttendance.aggregate([{ $match: { classroom: { $in: docs.map(item => item._id) } } }, { $group: { _id: '$classroom', learners: { $sum: 1 }, sessions: { $sum: { $size: '$sessions' } } } }]);
    const counts = new Map(attendance.map(item => [id(item._id), item]));
    rows = docs.map(item => ({ Classroom: item.title, Course: item.course?.title || '', Teacher: item.teacher?.name || '', Status: item.status, 'Starts at': dateText(item.startsAt), 'Learners attended': counts.get(id(item._id))?.learners || 0, 'Join sessions': counts.get(id(item._id))?.sessions || 0 }));
  } else if (kind === 'certificates') {
    const query = { ...range, ...courseScope, ...courseFilter, ...learnerFilter, ...(user.role === 'student' ? { student: user._id } : {}) };
    const enrollments = await Enrollment.find(query).populate('student', 'name email').populate('course', 'title lessons teacher').sort({ updatedAt: -1 }).limit(20000).lean();
    const courseIds = enrollments.map(item => item.course?._id).filter(Boolean);
    const exams = await Assessment.find({ course: { $in: courseIds }, kind: 'exam', published: true }).select('course points passPercent').lean();
    const examByCourse = new Map(); for (const exam of exams) examByCourse.set(id(exam.course), [...(examByCourse.get(id(exam.course)) || []), exam]);
    const examIds = exams.map(item => item._id);
    const submissions = await Submission.find({ student: { $in: enrollments.map(item => item.student?._id).filter(Boolean) }, assessment: { $in: examIds } }).select('student assessment score').populate('assessment', 'course').lean();
    rows = enrollments.flatMap(item => { const lessons = item.course?.lessons || [], complete = lessons.length > 0 && (item.completedLessons || []).filter(lesson => lessons.some(entry => id(entry._id) === id(lesson))).length === lessons.length; const required = examByCourse.get(id(item.course?._id)) || []; const passed = required.every(exam => { const score = submissions.find(sub => id(sub.student) === id(item.student?._id) && id(sub.assessment?._id || sub.assessment) === id(exam._id))?.score; return score != null && score >= exam.points * (exam.passPercent ?? 50) / 100; }); return complete && passed ? [{ Student: item.student?.name || '', Email: item.student?.email || '', Course: item.course?.title || '', 'Certificate ID': `DALO-${id(item._id).slice(-8).toUpperCase()}`, 'Completed at': dateText(item.updatedAt) }] : []; });
  } else if (kind === 'support') {
    const query = { ...range, ...(user.role === 'student' ? { student: user._id } : {}), ...(user.role === 'teacher' ? { $or: [{ student: user._id, requesterRole: 'teacher' }, { course: { $in: allowedCourseIds } }] } : {}) };
    const docs = await SupportTicket.find(query).populate('student', 'name email role').populate('course', 'title').sort({ updatedAt: -1 }).limit(20000).lean();
    rows = docs.map(item => ({ Ticket: item.ticketNumber || '', Sender: item.student?.name || '', Role: item.requesterRole || 'student', Category: item.category, Subject: item.subject, Course: item.course?.title || '', Status: item.status, 'Message count': item.messages?.length || 0, 'Updated at': dateText(item.updatedAt) }));
  } else {
    const error = new Error('Choose a supported report.'); error.status = 400; throw error;
  }
  const term = String(search).trim().toLowerCase();
  if (term) rows = rows.filter(row => Object.values(row).some(value => String(value ?? '').toLowerCase().includes(term)));
  return rows;
}

const reportTitles = { students: 'Student registrations', teachers: 'Teacher registrations', courses: 'Courses', enrollments: 'Enrollments', progress: 'Learning progress', payments: 'Payments and revenue', assessments: 'Assessment results', certificates: 'Certificates', attendance: 'Classroom attendance', classrooms: 'Classrooms', support: 'Support conversations' };
router.get('/', async (req, res, next) => {
  try {
    const kind = String(req.query.kind || (req.user.role === 'student' ? 'progress' : 'courses'));
    const rows = await reportRows(req.user, kind, req.query);
    const numeric = rows.map(row => Number(row.Progress)).filter(Number.isFinite);
    const revenue = rows.filter(row => row.Status === 'paid').reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
    res.json({ title: reportTitles[kind] || 'Report', kind, generatedAt: new Date(), total: rows.length, summary: { records: rows.length, completed: rows.filter(row => row.Status === 'completed' || row.Progress === 100).length, pending: rows.filter(row => ['pending', 'open', 'in-progress'].includes(row.Status)).length, averageProgress: numeric.length ? Math.round(numeric.reduce((sum, value) => sum + value, 0) / numeric.length) : null, revenue }, rows });
  } catch (error) { next(error); }
});
router.get('/export.xlsx', async (req, res, next) => {
  try {
    const kind = String(req.query.kind || (req.user.role === 'student' ? 'progress' : 'courses'));
    const rows = await reportRows(req.user, kind, req.query);
    const title = reportTitles[kind] || 'DaloOnline report';
    const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream: res, useStyles: true, useSharedStrings: false });
    const sheet = workbook.addWorksheet(title.slice(0, 31));
    const headers = rows.length ? Object.keys(rows[0]) : ['No records'];
    sheet.columns = headers.map(header => ({
      width: Math.min(32, Math.max(14, header.length + 3)),
      style: /amount|revenue/i.test(header) ? { numFmt: '#,##0.00' } : /at$|date|time/i.test(header) ? { numFmt: 'yyyy-mm-dd hh:mm' } : undefined,
    }));
    sheet.addRow([title]).font = { bold: true, size: 16, color: { argb: 'FF173B5A' } };
    sheet.addRow([`Generated ${new Date().toLocaleString()}`]);
    sheet.addRow([]);
    sheet.addRow(headers).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF173B5A' } };
    sheet.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4, column: Math.max(1, headers.length) } };
    for (const row of rows) sheet.addRow(headers.map(header => /at$|date|time/i.test(header) && row[header] ? new Date(row[header]) : row[header] ?? '')).commit();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${kind}-report-${new Date().toISOString().slice(0, 10)}.xlsx"`);
    await workbook.commit();
  } catch (error) { next(error); }
});
export default router;
