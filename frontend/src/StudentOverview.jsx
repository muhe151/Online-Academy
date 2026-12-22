import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, BookOpen, CalendarDays, CheckCircle2, Clock3, GraduationCap, MessageCircle, PlayCircle, Video } from 'lucide-react';
import { apiAssetUrl } from './services/urls';

const percentFor = enrollment => {
  const lessons = enrollment.course?.lessons || [];
  return lessons.length ? Math.min(100, Math.round((enrollment.completedLessons?.length || 0) / lessons.length * 100)) : Number(enrollment.progress) || 0;
};

export default function StudentOverview({ profile, data, assessments, classrooms, announcements = [], setTab, openChat }) {
  const enrollments = useMemo(() => (data.enrollments || []).filter(item => ['active', 'completed'].includes(item.status) && item.course), [data.enrollments]);
  const [slide, setSlide] = useState(0);
  const [certificateCount, setCertificateCount] = useState(null);
  const inProgress = enrollments.filter(item => percentFor(item) > 0 && percentFor(item) < 100);
  const completed = enrollments.filter(item => item.status === 'completed' || percentFor(item) === 100);
  const started = [...enrollments].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  const upcomingClassrooms = (classrooms || []).filter(item => item.status === 'live' || (item.status === 'scheduled' && new Date(item.startsAt) >= new Date())).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)).slice(0, 3);
  const upcomingAssessments = (assessments || []).filter(item => item.dueAt && new Date(item.dueAt) >= new Date()).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)).slice(0, 3);
  const slides = started.length ? started.slice(0, 4) : [null];
  const current = slides[slide % slides.length];
  useEffect(() => { const timer = window.setInterval(() => setSlide(value => (value + 1) % slides.length), 6500); return () => window.clearInterval(timer); }, [slides.length]);
  useEffect(() => {
    let active = true;
    Promise.all(enrollments.map(async item => { try { const { data: result } = await api.get(`/platform/certificates/${item.course._id}`); return result.data?.eligible ? 1 : 0; } catch { return 0; } }))
      .then(results => { if (active) setCertificateCount(results.reduce((sum, value) => sum + value, 0)); });
    return () => { active = false; };
  }, [enrollments]);
  const course = current?.course;
  const quickLinks = [
    ['Browse courses', BookOpen, () => setTab('courses')], ['Learning', PlayCircle, () => setTab('learning')],
    ['Assessments', CheckCircle2, () => setTab('assessments')], ['Certificates', Award, () => setTab('learning')],
    ['Study rooms', GraduationCap, () => setTab('study-rooms')], ['Classrooms', Video, () => setTab('classrooms')],
  ];
  return <div className="student-overview">
    <section className="student-hero" style={course?.image ? { backgroundImage: `linear-gradient(90deg,rgba(12,28,52,.94),rgba(12,28,52,.68) 55%,rgba(12,28,52,.16)),url("${apiAssetUrl(course.image)}")` } : undefined}>
      <div className="student-hero-copy"><span className="student-eyebrow">DALOONLINE · LEARN WITHOUT LIMITS</span><h2>{course ? `Welcome back, ${profile.name.split(' ')[0]}` : `Welcome, ${profile.name.split(' ')[0]}`}</h2><p>{course ? `Keep your momentum going in ${course.title}.` : 'Every lesson is a step forward. Find a course and make today count.'}</p><button className="button student-hero-button" onClick={() => setTab(course ? 'learning' : 'courses')}>{course ? 'Continue learning' : 'Explore courses'}<ArrowRight size={16}/></button></div>
      <div className="student-hero-controls"><button aria-label="Previous featured course" onClick={() => setSlide(value => (value - 1 + slides.length) % slides.length)}>‹</button><span>{slide + 1} / {slides.length}</span><button aria-label="Next featured course" onClick={() => setSlide(value => (value + 1) % slides.length)}>›</button></div>
    </section>
    <section className="student-stat-grid" aria-label="Learning statistics">
      {[[BookOpen, 'Enrolled courses', enrollments.length, 'Your learning library'], [PlayCircle, 'In progress', inProgress.length, 'Courses underway'], [CheckCircle2, 'Completed', completed.length, 'Courses finished'], [Clock3, 'Learning hours', '—', 'Not tracked yet'], [Award, 'Certificates', certificateCount ?? '…', 'Eligible certificates'], [CheckCircle2, 'Assessments', assessments.length, 'Available to you']].map(([Icon, label, value, caption]) => <article className="student-stat" key={label}><span><Icon size={18}/></span><div><small>{label}</small><b>{value}</b><em>{caption}</em></div></article>)}
    </section>
    <section className="student-section"><div className="student-section-heading"><div><span className="student-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Continue your learning</h2></div><button className="student-text-link" onClick={() => setTab('courses')}>View all courses <ArrowRight size={15}/></button></div>
      {started.length ? <div className="student-continue-grid">{started.slice(0, 3).map(item => { const percent = percentFor(item), isDone = percent >= 100; return <article className="student-continue-card" key={item._id}><div className="student-continue-image">{item.course.image ? <img src={apiAssetUrl(item.course.image)} alt=""/> : <span><BookOpen size={29}/></span>}<b>{item.course.category || 'Course'}</b></div><div className="student-continue-copy"><small>{item.course.level || 'Learning path'} · {item.course.lessons?.length || 0} lessons</small><h3>{item.course.title}</h3><p>{item.course.teacher?.name || item.course.teacherName || 'Dalo Academy'}</p><div className="student-progress-label"><span>{isDone ? 'Completed' : percent ? 'In progress' : 'Not started'}</span><b>{percent}%</b></div><div className="student-progress"><span style={{ width: `${percent}%` }}/></div><button className="button button-dark" onClick={() => setTab('learning')}>{isDone ? 'Review course' : percent ? 'Continue learning' : 'Start learning'}<ArrowRight size={15}/></button></div></article>; })}</div> : <div className="student-empty"><BookOpen size={22}/><div><b>Your courses will appear here</b><p>Explore the catalog and choose a course to get started.</p></div><button className="button button-dark" onClick={() => setTab('courses')}>Browse courses</button></div>}
    </section>
    <div className="student-overview-columns"><section className="student-section student-quick-panel"><div className="student-section-heading"><div><span className="student-eyebrow">YOUR SHORTCUTS</span><h2>Quick access</h2></div></div><div className="student-quick-grid">{quickLinks.map(([label, Icon, action]) => <button key={label} onClick={action}><span><Icon size={18}/></span><b>{label}</b><ArrowRight size={15}/></button>)}<button onClick={openChat}><span><MessageCircle size={18}/></span><b>Community chat</b><ArrowRight size={15}/></button></div></section>
      <section className="student-section student-upcoming"><div className="student-section-heading"><div><span className="student-eyebrow">WHAT'S NEXT</span><h2>Upcoming activities</h2></div></div>{[...upcomingClassrooms.map(item => ({ type: 'class', title: item.title, date: item.startsAt, Icon: Video })), ...upcomingAssessments.map(item => ({ type: 'assessment', title: item.title, date: item.dueAt, Icon: CheckCircle2 }))].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5).map((item, index) => <div className="student-activity-row" key={`${item.type}-${item.title}-${index}`}><span><item.Icon size={16}/></span><div><b>{item.title}</b><small>{item.type === 'class' ? 'Live classroom' : 'Assessment'} · {new Date(item.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</small></div><button onClick={() => setTab(item.type === 'class' ? 'classrooms' : 'assessments')} aria-label={`Open ${item.title}`}><ArrowRight size={15}/></button></div>)}{!upcomingClassrooms.length && !upcomingAssessments.length && <p className="student-no-activity"><CalendarDays size={17}/>No upcoming classes or assessment deadlines.</p>}</section></div>
    {announcements.length > 0 && <section className="student-section student-announcements"><div className="student-section-heading"><div><span className="student-eyebrow">FROM THE ACADEMY</span><h2>Latest announcements</h2></div></div>{announcements.slice(0, 3).map(item => <article key={item._id}><b>{item.name}</b><p>{item.description || 'An update from DaloOnline Academy.'}</p></article>)}</section>}
  </div>;
}
