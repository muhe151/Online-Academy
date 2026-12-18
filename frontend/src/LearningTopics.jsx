import { useEffect, useState } from 'react';
import { api } from './services/api';
import { downloadCertificatePdf } from './services/certificatePdf.js';
import { Award, ArrowUpRight, Check, CheckCircle2, FileText, Play, Printer, X, Youtube, Maximize2, Minimize2, LoaderCircle, BookOpen, Sparkles } from 'lucide-react';
import './topics.css';

function youtubeId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      return url.searchParams.get('v') || url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || '';
    }
  } catch { /* malformed links use the fallback card */ }
  return '';
}

function YouTubeOpen({ url, title }) {
  const [open, setOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const id = youtubeId(url);
  const embedUrl = id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : url;
  return <article className={`lesson-material-card ${open ? 'is-open' : ''}`}>
    {!open ? <button className="material-preview youtube-preview" onClick={() => setOpen(true)} aria-label={`Open video: ${title}`}>
      {id && !imageFailed ? <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt={`${title} YouTube thumbnail`} onError={() => setImageFailed(true)}/> : <span className="preview-fallback youtube-fallback"><Youtube size={42}/></span>}
      <span className="material-preview-shade"/><span className="youtube-brand"><Youtube size={21}/><b>YouTube</b></span><span className="preview-play"><Play size={20} fill="currentColor"/></span><span className="preview-caption">Watch lesson</span>
    </button> : <><div className="material-open-heading"><span><Youtube size={18}/>{title || 'Video lesson'}</span><button className="material-collapse" onClick={() => setOpen(false)}><Minimize2 size={15}/> Close video</button></div><div className="topic-video"><iframe src={embedUrl} title={title || 'YouTube course lesson'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div></>}
  </article>;
}

function PdfOpen({ url }) {
  const name = url.split('/').pop();
  const [source, setSource] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);
  async function openPdf() {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (source) return;
    setBusy(true); setError('');
    try { const { data } = await api.get(`/platform/materials/${name}`, { responseType: 'blob' }); setSource(URL.createObjectURL(data)); }
    catch (e) { setError(e.response?.data?.message || 'Could not open this PDF. Please try again.'); }
    finally { setBusy(false); }
  }
  return <article className={`lesson-material-card ${open ? 'is-open' : ''}`}>
    {!open ? <button className="material-preview pdf-preview" onClick={openPdf} disabled={busy} aria-label="Open PDF lesson"><span className="pdf-preview-icon"><FileText size={38}/></span><span className="material-preview-shade"/><span className="pdf-type-badge">PDF</span><span className="preview-play"><Maximize2 size={19}/></span><span className="preview-caption">{busy ? 'Loading PDF…' : 'Open PDF lesson'}</span></button> : <><div className="material-open-heading"><span><FileText size={18}/>PDF lesson</span><button className="material-collapse" onClick={openPdf}><Minimize2 size={15}/> Close PDF</button></div>{busy&&<small className="pdf-loading"><LoaderCircle size={15}/>Loading PDF…</small>}{error && <small className="pdf-error">{error}</small>}{source && <><iframe className="topic-pdf-frame" src={source} title="Course PDF lesson"/><a className="topic-download-link" href={source} download={name}>Download this PDF</a></>}</>}
  </article>;
}

function groupLessons(lessons = []) {
  const groups = new Map();
  lessons.forEach((lesson, index) => {
    const section = String(lesson.section || 'Topic 1').trim() || 'Topic 1';
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push({ lesson, index });
  });
  return [...groups.entries()];
}

export default function LearningTopics({ enrollments = [], act }) {
  const [certificate, setCertificate] = useState(null), [certificateRequirements, setCertificateRequirements] = useState({}), [certificateError, setCertificateError] = useState('');
  useEffect(() => {
    let current = true;
    Promise.all(enrollments.filter(item => item.course?._id).map(async item => {
      try { const { data } = await api.get(`/platform/certificates/${item.course._id}`); return [String(item.course._id), data.data]; }
      catch { return [String(item.course._id), null]; }
    })).then(entries => { if (current) setCertificateRequirements(Object.fromEntries(entries)); });
    return () => { current = false; };
  }, [enrollments]);
  const allLessons = enrollments.reduce((sum, item) => sum + (item.course?.lessons?.length || 0), 0);
  const completedLessons = enrollments.reduce((sum, item) => sum + (item.completedLessons?.length || 0), 0);
  const completedCourses = Object.values(certificateRequirements).filter(item => item?.eligible).length;
  async function showCertificate(courseId) { await act(async () => { const { data } = await api.get(`/platform/certificates/${courseId}`); setCertificateRequirements(current => ({ ...current, [String(courseId)]: data.data })); if (data.data.eligible) setCertificate(data.data); }); }
  async function completeLesson(course, lesson) {
    await act(async () => {
      const { data: result } = await api.post(`/courses/${course._id}/lessons/${lesson._id}/complete`);
      if (result.data?.progress === 100) {
        try { const { data } = await api.get(`/platform/certificates/${course._id}`); setCertificateRequirements(current => ({ ...current, [String(course._id)]: data.data })); if (data.data.eligible) setCertificate(data.data); }
        catch { /* The completed course card keeps a certificate action available. */ }
      }
    });
  }
  return <div className="learning-topics">
    <section className="dash-panel learning-hero">
      <div className="learning-hero-copy"><span className="learning-eyebrow"><Sparkles size={13}/> YOUR LEARNING JOURNEY</span><h2>Small steps add up.</h2><p>Open each lesson, study the video or PDF, then mark it complete. Your progress saves automatically and your certificate is ready when you finish a course.</p></div>
      <div className="learning-summary"><div><BookOpen size={17}/><b>{enrollments.length}</b><small>Courses</small></div><div><CheckCircle2 size={17}/><b>{completedLessons}<small> / {allLessons}</small></b><small>Lessons complete</small></div><div><Award size={17}/><b>{completedCourses}</b><small>Certificates earned</small></div></div>
    </section>
    {enrollments.map(enrollment => {
      const course = enrollment.course;
      if (!course) return null;
      const lessons = course.lessons || [];
      const completed = new Set((enrollment.completedLessons || []).map(String));
      const progress = lessons.length ? Math.min(100, Math.round(completed.size / lessons.length * 100)) : 0;
      const finished = progress === 100 && lessons.length > 0;
      const requirements = certificateRequirements[String(course._id)];
      return <section className={`learning-course ${finished ? 'course-finished' : ''}`} key={enrollment._id}>
        <div className="learning-course-banner"><div className="learning-course-mark"><BookOpen size={20}/></div><div className="learning-course-heading"><span className="course-chip">{course.category} · {course.level}</span><h3>{course.title}</h3><p>{course.description}</p></div><div className="learning-progress-ring" style={{ '--course-progress': `${progress}%` }}><span><b>{progress}%</b><small>complete</small></span></div></div>
        {(course.learningObjectives?.length>0||course.prerequisites?.length>0||course.duration)&&<div className="learning-course-details">{course.duration&&<span className="learning-course-duration">Course length · {course.duration}</span>}{course.learningObjectives?.length>0&&<div><b>What you will learn</b><ul>{course.learningObjectives.map((objective,index)=><li key={`${objective}-${index}`}>{objective}</li>)}</ul></div>}{course.prerequisites?.length>0&&<div><b>Recommended before you start</b><ul>{course.prerequisites.map((item,index)=><li key={`${item}-${index}`}>{item}</li>)}</ul></div>}</div>}<div className="learning-progress-details"><div className="learning-progress-label"><b>{finished ? 'Course completed' : progress ? 'You’re making progress' : 'Ready when you are'}</b><span>{completed.size} of {lessons.length} lessons</span></div><div className="lesson-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }}/></div></div>
        {finished && <div className={`course-completion-banner ${requirements?.eligible ? 'certificate-ready' : 'certificate-locked'}`}><span><Award size={19}/><span><b>{requirements?.eligible ? 'Course complete — certificate unlocked!' : 'All lessons complete!'}</b><small>{requirements?.eligible ? 'Course requirements are complete. Your certificate is ready.' : !requirements ? 'Checking course requirements…' : requirements.examsRequired === 0 ? 'All lessons are complete. Your certificate is ready.' : `${requirements.examsPassed} of ${requirements.examsRequired} exams passed. Pass each exam with at least ${requirements.passPercent}% to unlock your certificate.`}</small></span></span>{requirements?.eligible && <button className="certificate-trigger" onClick={() => showCertificate(course._id)}><Award size={15}/> Get certificate</button>}</div>}
        {lessons.length ? groupLessons(lessons).map(([section, unitLessons]) => {
          const unitDone = unitLessons.filter(({ lesson }) => completed.has(String(lesson._id))).length;
          return <section className="learning-unit" key={section}><header className="learning-unit-header"><div><span>LEARNING UNIT</span><h3>{section}</h3></div><small>{unitDone}/{unitLessons.length} complete</small></header>{unitLessons.map(({ lesson, index }) => {
            const isComplete = completed.has(String(lesson._id));
            return <article className={`learning-topic ${isComplete ? 'is-complete' : ''}`} key={lesson._id || index}>
              <div className="learning-topic-title"><span>{isComplete ? <Check size={15}/> : lesson.pdfUrl || lesson.content || lesson.resources?.length ? <FileText size={15}/> : <Play size={14}/>}</span><b>{index + 1}. {lesson.title}</b>{lesson.duration && <small>{lesson.duration}</small>}{isComplete && <em>Complete</em>}</div>
              {(lesson.videoUrl || lesson.pdfUrl) && <div className="lesson-material-grid">{lesson.videoUrl && <YouTubeOpen url={lesson.videoUrl} title={lesson.title}/ >}{lesson.pdfUrl && <PdfOpen url={lesson.pdfUrl}/>}</div>}
              {lesson.content && <div className="learning-lesson-content">{lesson.content}</div>}
              {lesson.resources?.length > 0 && <div className="learning-lesson-resources"><b>Further learning</b>{lesson.resources.map((resource, resourceIndex) => <a key={`${resource.url}-${resourceIndex}`} href={resource.url} target="_blank" rel="noreferrer">{resource.title || resource.url}<ArrowUpRight size={13}/></a>)}</div>}
              {!isComplete && <div className="lesson-completion-action"><span>Finished studying this lesson?</span><button className="lesson-complete" onClick={() => completeLesson(course, lesson)}><CheckCircle2 size={14}/> Mark complete</button></div>}
            </article>;
          })}</section>;
        }) : <p className="topic-empty">Your teacher has not added lessons to this course yet.</p>}
      </section>;
    })}
    {!enrollments.length && <div className="dash-panel learning-empty"><span><BookOpen size={25}/></span><h3>Your next learning adventure starts here</h3><p>Explore the course catalog, enroll in a course, and your lessons will show up here.</p></div>}
    {certificate && <div className="certificate-overlay"><section className="completion-certificate" role="dialog" aria-modal="true" aria-label="Course completion certificate"><button className="certificate-close" onClick={() => setCertificate(null)} aria-label="Close certificate"><X size={18}/></button><div className="certificate-content"><span className="certificate-seal"><Award size={30}/></span><small>DALO ACADEMY · LEARNING ACHIEVEMENT</small><h2>Certificate of Completion</h2><p>This certificate is proudly presented to</p><h3>{certificate.learner}</h3><p>for successfully completing the course</p><h4>{certificate.course}</h4><div className="certificate-signatures"><span><b>{certificate.teacher}</b><small>Course instructor</small></span><span><b>{new Date(certificate.completedAt).toLocaleDateString()}</b><small>Completion date</small></span></div><small className="certificate-id">Certificate ID · {certificate.certificateId}</small></div><div className="certificate-actions">{certificateError && <p className="certificate-error" role="alert">{certificateError}</p>}<button className="button button-dark" onClick={async () => { setCertificateError(''); try { await downloadCertificatePdf(certificate); } catch { setCertificateError('Could not download the certificate. Try printing it as a PDF.'); } }}><Award size={15}/> Download certificate PDF</button><button className="button button-light" onClick={() => window.print()}><Printer size={15}/> Print</button><button className="button button-light" onClick={() => setCertificate(null)}>Close</button></div></section></div>}
  </div>;
}
