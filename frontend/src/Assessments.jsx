import { useState } from 'react';
import { api } from './services/api';

const newQuestion = () => ({ prompt: '', type: 'choice', options: ['', '', '', ''], correctAnswer: '', points: 1 });
const QUESTIONS_PER_PAGE = 5;

export function TeacherAssessments({ courses = [], assessments = [], refresh, act }) {
  const [courseId, setCourseId] = useState(''), [title, setTitle] = useState(''), [description, setDescription] = useState(''), [kind, setKind] = useState('assignment');
  const [questions, setQuestions] = useState([newQuestion()]), [dueAt, setDueAt] = useState(''), [openId, setOpenId] = useState(''), [submissions, setSubmissions] = useState([]), [error, setError] = useState('');
  const [gradeDrafts, setGradeDrafts] = useState({}), [gradeSaving, setGradeSaving] = useState(''), [gradeNotices, setGradeNotices] = useState({});
  const editQuestion = (index, changes) => setQuestions(items => items.map((q, i) => i === index ? { ...q, ...changes } : q));
  async function loadSubmissions(id) { const { data } = await api.get(`/platform/assessments/${id}/submissions`); setSubmissions(data.data || []); }
  async function showSubmissions(id) { if (openId === id) { setOpenId(''); return; } try { await loadSubmissions(id); setOpenId(id); } catch (e) { setError(e.response?.data?.message || 'Could not load submissions.'); } }
  function draftFor(submission) { return gradeDrafts[submission._id] || { score: submission.score ?? submission.autoScore ?? 0, feedback: submission.feedback || '' }; }
  async function saveStudentGrade(event, assessment, submission) {
    event.preventDefault();
    const draft = draftFor(submission), score = Number(draft.score);
    setGradeSaving(submission._id); setGradeNotices(current => ({ ...current, [submission._id]: null }));
    try {
      const { data } = await api.patch(`/platform/submissions/${submission._id}/grade`, { score, feedback: draft.feedback });
      setSubmissions(current => current.map(item => item._id === submission._id ? { ...item, ...data.data, student: item.student } : item));
      setGradeDrafts(current => ({ ...current, [submission._id]: { score: data.data.score, feedback: data.data.feedback || '' } }));
      setGradeNotices(current => ({ ...current, [submission._id]: { type: 'success', text: `Grade saved for ${submission.student?.name || 'student'}.` } }));
      refresh?.();
    } catch (e) {
      setGradeNotices(current => ({ ...current, [submission._id]: { type: 'error', text: e.response?.data?.message || 'Could not save this grade. Please try again.' } }));
    } finally { setGradeSaving(''); }
  }
  return <div className="assessment-layout">
    <section className="dash-panel form-panel assessment-builder"><div className="assessment-heading"><span className="assessment-icon">✦</span><div><h2>Build an assessment</h2><p>Create a polished assignment or exam with automatic marking for objective questions.</p></div></div>
      {!courses.length && <p className="assessment-error">No courses yet. Create a course from the Teacher dashboard first.</p>}
      <form onSubmit={e => { e.preventDefault(); setError(''); act(async () => { await api.post('/platform/assessments', { courseId, title, description, kind, questions, dueAt: dueAt || undefined }); setTitle(''); setDescription(''); setQuestions([newQuestion()]); setDueAt(''); }); }}>
        <label>Course<select required value={courseId} onChange={e => setCourseId(e.target.value)}><option value="">Choose a course</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></label>
        <div className="form-split"><label>Work type<select value={kind} onChange={e => setKind(e.target.value)}><option value="assignment">Assignment</option><option value="exam">Exam</option></select></label><label>Due date (optional)<input type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)} /></label></div>
        <label>Title<input required minLength="3" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Biology · Unit 2 check-in" /></label>
        <label>Instructions<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Share any guidance students need" /></label>
        <div className="question-builder-title"><div><h3>Questions</h3><small>Choose the response style and set the answer key.</small></div><span>{questions.length} item{questions.length === 1 ? '' : 's'}</span></div>
        {questions.map((q, index) => <article className="question-editor" key={index}><div className="question-editor-top"><b>Question {String(index + 1).padStart(2, '0')}</b><button type="button" className="remove-question" disabled={questions.length === 1} onClick={() => setQuestions(items => items.filter((_, i) => i !== index))}>Remove</button></div>
          <label>Question prompt<textarea required value={q.prompt} onChange={e => editQuestion(index, { prompt: e.target.value })} placeholder={q.type === 'blank' ? 'Example: The largest planet is ____.' : 'Write your question here'} /></label>
          <div className="form-split"><label>Answer type<select value={q.type} onChange={e => editQuestion(index, { type: e.target.value, correctAnswer: '' })}><option value="choice">Multiple choice</option><option value="blank">Fill in the blank</option><option value="writing">Written response</option></select></label><label>Points<input type="number" min="0.1" max="100" step="0.1" required value={q.points} onChange={e => editQuestion(index, { points: e.target.value })} /></label></div>
          {q.type === 'choice' && <div className="answer-key"><strong>Answer options</strong><div className="option-grid">{q.options.map((option, oi) => <input key={oi} aria-label={`Question ${index + 1} option ${oi + 1}`} value={option} onChange={e => { const value = e.target.value; editQuestion(index, { options: q.options.map((item, i) => i === oi ? value : item), ...(option && q.correctAnswer === option ? { correctAnswer: value } : {}) }); }} placeholder={`Option ${String.fromCharCode(65 + oi)}`} required />)}</div><label>Correct answer<select required value={q.correctAnswer} onChange={e => editQuestion(index, { correctAnswer: e.target.value })}><option value="">Choose the correct option</option>{q.options.filter(x => x.trim()).map((option, oi) => <option key={oi} value={option}>{option}</option>)}</select></label></div>}
          {q.type === 'blank' && <label className="answer-key">Correct answer<input required value={q.correctAnswer} onChange={e => editQuestion(index, { correctAnswer: e.target.value })} placeholder="Enter the expected answer" /><small>Answers are matched without case or extra spaces.</small></label>}
          {q.type === 'writing' && <p className="manual-note">Written responses are sent to you for review and grading.</p>}
        </article>)}
        <button type="button" className="add-question" onClick={() => setQuestions(items => [...items, newQuestion()])}>＋ Add a question</button>
        <button className="button button-dark" disabled={!courses.length}>Publish to students</button>
      </form>{error && <p className="assessment-error">{error}</p>}
    </section>
    <section className="dash-panel teacher-gradebook"><h2>Your assignments and exams</h2><p>Review each learner’s answers and save their final mark with private feedback.</p>{assessments.map(a => <article className="assessment-card" key={a._id}><div><span className="course-chip">{a.kind} · {a.course?.title}</span><h3>{a.title}</h3><p>{a.description}</p><small>{a.questions?.length || 0} questions · {a.points} points{a.dueAt ? ` · Due ${new Date(a.dueAt).toLocaleString()}` : ''}</small></div><button className="button button-light" onClick={() => showSubmissions(a._id)}>{openId === a._id ? 'Hide submissions' : 'Review submissions'}</button>{openId === a._id && <div className="submission-list">{submissions.length ? submissions.map(s => { const draft = draftFor(s); const notice = gradeNotices[s._id]; return <article className="submission-card gradebook-student" key={s._id}><header className="gradebook-student-head"><span className="student-initials">{(s.student?.name || 'Student').split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><b>{s.student?.name || 'Student'}</b><small>{s.student?.email} · Submitted {new Date(s.submittedAt).toLocaleString()}</small></span>{s.score != null && <strong className="saved-grade-badge">{s.score} / {a.points}</strong>}</header><div className="gradebook-answers">{s.answers.map(answer => { const question = a.questions.find(q => q._id === answer.question); return <div className="gradebook-answer" key={answer.question}><small>{question?.type === 'writing' ? 'WRITTEN RESPONSE' : `${question?.points} POINTS · ${question?.type === 'choice' ? 'MULTIPLE CHOICE' : 'FILL IN THE BLANK'}`}</small><strong>{question?.prompt}</strong><p>{answer.text}</p>{question?.type !== 'writing' && <span className={String(answer.text).trim().toLocaleLowerCase() === String(question?.correctAnswer || '').trim().toLocaleLowerCase() ? 'answer-correct' : 'answer-incorrect'}>{String(answer.text).trim().toLocaleLowerCase() === String(question?.correctAnswer || '').trim().toLocaleLowerCase() ? 'Correct answer' : `Expected: ${question?.correctAnswer}`}</span>}</div>; })}</div>{s.maxAutoScore > 0 && <div className="auto-grade-summary">✓ Auto-marked score <b>{s.autoScore} / {s.maxAutoScore}</b></div>}<form className="grade-entry-form" onSubmit={event => saveStudentGrade(event, a, s)}><div className="grade-entry-heading"><span><b>Record final grade</b><small>Saved grades appear on this student’s dashboard.</small></span>{s.gradedAt && <small>Last saved {new Date(s.gradedAt).toLocaleString()}</small>}</div><div className="grade-entry-fields"><label>Final score <span>out of {a.points}</span><input type="number" min={s.autoScore || 0} max={a.points} step="0.1" required value={draft.score} onChange={e => setGradeDrafts(current => ({ ...current, [s._id]: { ...draft, score: e.target.value } }))} /></label><label>Private feedback<textarea rows="2" maxLength="5000" placeholder="Share clear, helpful feedback with the student" value={draft.feedback} onChange={e => setGradeDrafts(current => ({ ...current, [s._id]: { ...draft, feedback: e.target.value } }))} /></label></div>{notice && <p className={`grade-save-notice ${notice.type}`} role="status">{notice.text}</p>}<button className="button button-dark" disabled={gradeSaving === s._id}>{gradeSaving === s._id ? 'Saving grade…' : s.score != null ? 'Update saved grade' : 'Save grade for student'}</button></form></article>; }) : <p>No submissions yet.</p>}</div>}</article>)}{!assessments.length && <p>No published work yet.</p>}</section>
  </div>;
}

export function StudentAssessments({ assessments = [], submissions = [], refresh }) {
  const submittedById = Object.fromEntries(submissions.map(s => [String(s.assessment), s])); const [notice, setNotice] = useState(''), [busyId, setBusyId] = useState('');
  const [pages, setPages] = useState({}), [draftAnswers, setDraftAnswers] = useState({});
  return <div className="dash-panel assessment-student-panel"><div className="assessment-heading"><span className="assessment-icon">✎</span><div><h2>Assignments and exams</h2><p>Complete your course work and get instant results on automatically marked questions. Submitted exams stay here for 24 hours by default; assignments remain available.</p></div></div>
    {assessments.map(a => {
      const previous = submittedById[String(a._id)], isExam = a.kind === 'exam', isLocked = isExam && Boolean(previous), pageCount = Math.ceil(a.questions.length / QUESTIONS_PER_PAGE), page = Math.min(pages[a._id] || 0, Math.max(0, pageCount - 1));
      const savedAnswers = Object.fromEntries((previous?.answers || []).map(answer => [String(answer.question), answer.text]));
      const answers = { ...savedAnswers, ...(draftAnswers[a._id] || {}) }, pageQuestions = a.questions.slice(page * QUESTIONS_PER_PAGE, (page + 1) * QUESTIONS_PER_PAGE);
      const setAnswer = (questionId, value) => setDraftAnswers(current => ({ ...current, [a._id]: { ...(current[a._id] || {}), [questionId]: value } }));
      const submitWork = async event => {
        event.preventDefault();
        if (a.questions.some(item => !String(answers[item._id] || '').trim())) { setNotice('Please answer every question before submitting.'); return; }
        setBusyId(a._id); setNotice('');
        try { const { data } = await api.post(`/platform/assessments/${a._id}/submissions`, { answers }); setNotice(data.message); await refresh(); }
        catch (err) { setNotice(err.response?.data?.message || 'Could not submit your work.'); }
        finally { setBusyId(''); }
      };
      return <article className="student-assessment" key={a._id}><div className="student-assessment-head"><span className="course-chip">{a.kind} · {a.course?.title}</span><span className="assessment-points">{a.points} points</span></div><h3>{a.title}</h3><p>{a.description}</p>{a.dueAt && <small className="assessment-due">Due {new Date(a.dueAt).toLocaleString()}</small>}
        {!isLocked && <form onSubmit={submitWork}>
          <div className="assessment-page-progress"><span>Page {page + 1} of {pageCount} · Questions {page * QUESTIONS_PER_PAGE + 1}–{Math.min((page + 1) * QUESTIONS_PER_PAGE, a.questions.length)}</span>{pageCount > 1 && <div>{Array.from({ length: pageCount }, (_, index) => <i key={index} className={`${index === page ? 'current' : ''} ${a.questions.slice(index * QUESTIONS_PER_PAGE, (index + 1) * QUESTIONS_PER_PAGE).every(item => String(answers[item._id] || '').trim()) ? 'answered' : ''}`} />)}</div>}</div>
          {pageQuestions.map((question, index) => { const questionNumber = page * QUESTIONS_PER_PAGE + index + 1; return <div className="student-question" key={question._id}><div className="student-question-meta"><span>QUESTION {String(questionNumber).padStart(2, '0')}</span><small>{question.points} pt{Number(question.points) === 1 ? '' : 's'}</small></div><strong>{question.prompt}</strong>{question.type === 'choice' ? <div className="student-options">{question.options.map(option => <label key={option}><input type="radio" name={question._id} value={option} required checked={answers[question._id] === option} onChange={e => setAnswer(question._id, e.target.value)} /><span>{option}</span></label>)}</div> : <textarea name={question._id} required rows={question.type === 'writing' ? 5 : 2} placeholder={question.type === 'blank' ? 'Type the missing word or phrase' : 'Write your response…'} value={answers[question._id] || ''} onChange={e => setAnswer(question._id, e.target.value)} />}</div>; })}
          <div className="assessment-page-controls">{pageCount > 1 && <button type="button" className="button button-light" disabled={page === 0} onClick={() => setPages(current => ({ ...current, [a._id]: page - 1 }))}>← Previous page</button>}{page < pageCount - 1 ? <button type="button" className="button button-dark" onClick={() => setPages(current => ({ ...current, [a._id]: page + 1 }))}>Next page →</button> : <button className="button button-dark" disabled={busyId === a._id}>{busyId === a._id ? 'Submitting…' : isExam ? 'Finish and submit exam' : previous ? 'Save assignment edits' : 'Submit assignment'}</button>}</div>
        </form>}
        {isLocked && <div className="exam-closed"><b>Exam submitted · attempt closed</b><span>Your exam is locked and can no longer be edited. Your submitted answers and mark are below.</span></div>}
        {previous && <div className={`grade-feedback ${previous.score == null ? 'grade-pending' : 'grade-ready'}`}>{previous.score == null ? <><b>Submitted · {previous.autoScore} / {previous.maxAutoScore} points auto-marked</b><span>Written responses are waiting for your teacher to review. Your final mark will appear here.</span></> : <><b>Your mark: {previous.score} / {a.points}</b><span>{Math.round(previous.score / a.points * 100)}% · Final grade returned</span></>}{previous.feedback && <p>{previous.feedback}</p>}</div>}
      </article>;
    })}
    {!assessments.length && <p>No assignments or exams are available for your enrolled courses yet.</p>}{notice && <p className="assessment-notice" role="status">{notice}</p>}
  </div>;
}
