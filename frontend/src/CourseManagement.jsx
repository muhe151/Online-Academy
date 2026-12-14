import { useEffect, useState } from 'react';
import { api } from './services/api';
import CourseTopics from './CourseTopics.jsx';

export default function CourseManagement({ course, act }) {
  const [editing, setEditing] = useState(false);
  const [contentOpen, setContentOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [learners, setLearners] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: course.title, description: course.description, category: course.category, language: course.language, level: course.level, price: course.price, image: course.image || '' });
  useEffect(() => setForm({ title: course.title, description: course.description, category: course.category, language: course.language, level: course.level, price: course.price, image: course.image || '' }), [course._id, course.updatedAt]);
  useEffect(() => setContentOpen(false), [course._id]);
  async function loadRoster() {
    if (rosterOpen) { setRosterOpen(false); return; }
    try { const { data } = await api.get(`/courses/${course._id}/students`); setLearners(data.data || []); setRosterOpen(true); setError(''); }
    catch (e) { setError(e.response?.data?.message || 'Could not load course learners.'); }
  }
  return <div className="course-management">
    <div className="course-management-actions"><span className={`course-state ${course.archived ? 'archived' : course.approval}`}>{course.archived ? 'Archived' : course.approval || (course.published ? 'Published' : 'Draft')}</span><button className="button button-light" onClick={() => setEditing(value => !value)}>{editing ? 'Cancel edit' : 'Edit details'}</button><button className="button button-light" onClick={() => setContentOpen(value => !value)}>{contentOpen ? 'Hide topics' : 'Manage topics'}</button><button className="button button-light" onClick={loadRoster}>{rosterOpen ? 'Hide learners' : 'Learner roster'}</button><button className="button button-light" onClick={() => act(() => api.patch(`/courses/${course._id}/archive`, { archived: !course.archived }))}>{course.archived ? 'Restore course' : 'Archive course'}</button><button className="reject-btn" onClick={() => { if (window.confirm(`Delete “${course.title}”? Courses with learner records must be archived instead.`)) act(() => api.delete(`/courses/${course._id}`)); }}>Delete</button></div>
    {editing && <form className="course-edit-form" onSubmit={e => { e.preventDefault(); setError(''); act(async () => { await api.patch(`/courses/${course._id}`, { ...form, price: Number(form.price) }); setEditing(false); }); }}><label>Course title<input required minLength="5" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label><label>Description<textarea required minLength="20" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><div className="form-split"><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{['Languages','Development','Design','Computer Skills'].map(value => <option key={value}>{value}</option>)}</select></label><label>Level<select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>{['Beginner','Intermediate','Advanced'].map(value => <option key={value}>{value}</option>)}</select></label><label>Language<select value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}>{['English','Afaan Oromo','Amharic','Arabic'].map(value => <option key={value}>{value}</option>)}</select></label><label>Price<input type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}/></label></div><label>Cover image URL<input type="url" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })}/></label><button className="button button-dark">Save course details</button></form>}
    {error && <p className="assessment-error">{error}</p>}{rosterOpen && <section className="course-roster"><h4>Learners · {learners.length}</h4>{learners.map(enrollment => <div className="roster-row" key={enrollment._id}><b>{enrollment.student?.name}</b><small>{enrollment.student?.email} · {enrollment.progress}% · {enrollment.status}</small></div>)}{!learners.length && <p>No enrolled learners yet.</p>}</section>}
    {contentOpen && <CourseTopics course={course} act={act}/>}
  </div>;
}
