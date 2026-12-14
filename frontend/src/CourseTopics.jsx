import { useState } from 'react';
import { api } from './services/api';
import { FileText, Pencil, Play, Plus, Save, Trash2, X } from 'lucide-react';
import './topics.css';

export default function CourseTopics({ course, act }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [section, setSection] = useState('Topic 1');
  const [editingId, setEditingId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editSection, setEditSection] = useState('Topic 1');
  const [feedback, setFeedback] = useState('');
  const topics = course.lessons || [];
  const groups = topics.reduce((list, topic, index) => {
    const name = String(topic.section || 'Topic 1').trim() || 'Topic 1';
    let group = list.find(item => item.name === name);
    if (!group) { group = { name, lessons: [] }; list.push(group); }
    group.lessons.push({ topic, index });
    return list;
  }, []);

  function beginEdit(topic) {
    setEditingId(topic._id);
    setEditTitle(topic.title || '');
    setEditUrl(topic.videoUrl || '');
    setEditSection(topic.section || 'Topic 1');
  }

  function submitLesson(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const file = form.elements.pdf.files?.[0];
    if (!String(body.get('url') || '').trim() && !file) { setFeedback('Add a YouTube URL, choose a PDF, or include both before adding this lesson.'); return; }
    setFeedback('');
    act(async () => {
      await api.post(`/platform/courses/${course._id}/lessons`, body);
      setFeedback('Lesson added successfully. Students will see it after course approval and enrollment.');
      setTitle(''); setUrl(''); setSection('Topic 1'); form.reset();
    });
  }

  function saveEdit(event, topic) {
    event.preventDefault();
    const form = event.currentTarget;
    act(async () => {
      await api.patch(`/platform/courses/${course._id}/lessons/${topic._id}`, new FormData(form));
      setFeedback('Lesson updated successfully.');
      setEditingId(''); setEditTitle(''); setEditUrl(''); setEditSection('Topic 1');
    });
  }

  function deleteLesson(topic) {
    if (!window.confirm(`Delete “${topic.title}” and its attached lesson files?`)) return;
    act(async () => { await api.delete(`/platform/courses/${course._id}/lessons/${topic._id}`); setFeedback('Lesson deleted.'); });
  }

  return <section className="topic-manager">
    <div className="topic-manager-head"><div><b>Lessons and course files</b><small>Add and manage YouTube videos and PDF materials for each lesson.</small></div><span>{topics.length} lessons</span></div>
    {feedback && <p className="topic-feedback" role="status">{feedback}</p>}
    {groups.map(group => <div className="teacher-topic-group" key={group.name}><h4 className="topic-group-title">{group.name}</h4>{group.lessons.map(({ topic, index }) => <article className={`topic-row ${editingId === topic._id ? 'topic-row-editing' : ''}`} key={topic._id || index}>
      <span className="topic-play">{topic.videoUrl ? <Play size={13} fill="currentColor"/> : <FileText size={14}/>}</span>
      <span className="topic-info"><b>{index + 1}. {topic.title}</b><small>{topic.videoUrl ? 'YouTube video' : ''}{topic.videoUrl && topic.pdfUrl ? ' · ' : ''}{topic.pdfUrl ? 'PDF attached' : ''}</small></span>
      {topic.videoUrl && <a href={topic.videoUrl.replace('youtube-nocookie.com/embed/', 'youtube.com/watch?v=')} target="_blank" rel="noreferrer">Open video ↗</a>}
      <div className="topic-actions"><button type="button" className="topic-edit-button" onClick={() => editingId === topic._id ? setEditingId('') : beginEdit(topic)} aria-label={`Edit ${topic.title}`}><Pencil size={14}/> Edit</button><button type="button" className="topic-delete-button" onClick={() => deleteLesson(topic)} aria-label={`Delete ${topic.title}`}><Trash2 size={14}/> Delete</button></div>
      {editingId === topic._id && <form className="topic-edit-form" onSubmit={event => saveEdit(event, topic)}>
        <label>Topic / unit<input required minLength="2" maxLength="80" name="section" value={editSection} onChange={event => setEditSection(event.target.value)} placeholder="Topic 1"/></label>
        <label>Lesson title<input required minLength="2" maxLength="120" name="title" value={editTitle} onChange={event => setEditTitle(event.target.value)}/></label>
        <label>YouTube URL<input name="url" type="url" value={editUrl} onChange={event => setEditUrl(event.target.value)} placeholder="https://youtu.be/…"/></label>
        <label>Replace PDF (optional)<input type="file" name="pdf" accept="application/pdf"/></label>
        <small>Leave the video URL blank to remove the video. Keep or upload a PDF so the lesson still has content.</small>
        <div className="topic-edit-actions"><button className="button button-dark"><Save size={14}/> Save changes</button><button type="button" className="button button-light" onClick={() => setEditingId('')}><X size={14}/> Cancel</button></div>
      </form>}
    </article>)}</div>)}
    {!topics.length && <p className="topic-empty">Add at least one lesson before sending this course for review.</p>}
    <form className="topic-form" onSubmit={submitLesson}>
      <label>Topic / unit<input required minLength="2" maxLength="80" name="section" value={section} onChange={event => setSection(event.target.value)} placeholder="Topic 1"/></label>
      <label>Lesson title<input required minLength="2" maxLength="120" name="title" list="academy-topic-suggestions" value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. HTML, CSS, JavaScript, Python"/><datalist id="academy-topic-suggestions"><option value="HTML"/><option value="CSS"/><option value="JavaScript"/><option value="Python"/><option value="React"/><option value="Node.js"/><option value="English conversation"/><option value="Arabic conversation"/><option value="Amharic conversation"/><option value="Afaan Oromo conversation"/></datalist></label>
      <label>YouTube URL (optional)<input name="url" type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://youtu.be/…"/></label>
      <label>PDF file (optional)<input type="file" name="pdf" accept="application/pdf"/></label>
      <button className="button button-dark"><Plus size={15}/> Add lesson</button>
      <small>Provide a YouTube URL, a PDF, or both. You can add more lessons before submitting.</small>
    </form>
    {course.approval === 'draft' ? <button className="button button-dark topic-submit" disabled={!topics.length} onClick={() => act(async () => { await api.patch(`/courses/${course._id}/submit`); setFeedback('Course submitted successfully. It is now waiting for admin approval.'); })}>Submit course to admin for approval</button> : <p className="topic-status">{course.approval === 'pending' ? '✓ Course submitted · waiting for admin review' : course.approval === 'approved' ? '✓ Course published and available to students' : course.approval === 'rejected' ? 'Course was returned for changes' : ''}</p>}
  </section>;
}
