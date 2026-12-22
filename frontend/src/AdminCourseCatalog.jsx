import { useEffect, useState } from 'react';
import { ArrowRight, Facebook, ImagePlus, Instagram, Linkedin, Send, Trash2, Twitter, Youtube } from 'lucide-react';
import { api, coursesApi } from './services/api';
import { apiAssetUrl } from './services/urls';
import CourseManagement from './CourseManagement.jsx';

const socialItems = [
  ['facebook', 'Facebook', Facebook], ['youtube', 'YouTube', Youtube],
  ['telegram', 'Telegram', Send], ['linkedin', 'LinkedIn', Linkedin],
  ['x', 'X', Twitter], ['instagram', 'Instagram', Instagram],
];
const freshCourse = { title: '', description: '', category: 'Development', language: 'English', level: 'Beginner', price: 0, image: '', teacher: '', subcategory: '', duration: '', enrollmentLimit: '', objectivesText: '', prerequisitesText: '' };
const assetUrl = apiAssetUrl;

function HomepageImagesEditor() {
  const [images,setImages]=useState({hero:'',courseCover:''}),[files,setFiles]=useState({}),[busy,setBusy]=useState(''),[message,setMessage]=useState('');
  useEffect(()=>{api.get('/platform/public-settings').then(({data})=>setImages(data.homeImages||{hero:'',courseCover:''})).catch(()=>{})},[]);
  async function save(event,slot){event.preventDefault();if(!files[slot]){setMessage('Choose an image first.');return}setBusy(slot);setMessage('');try{const payload=new FormData();payload.append('file',files[slot]);const{data}=await api.put(`/platform/admin/site-images/${slot}`,payload,{headers:{'Content-Type':'multipart/form-data'}});setImages(data.homeImages||images);setFiles(current=>({...current,[slot]:null}));setMessage(data.message||'Homepage image saved.')}catch(error){setMessage(error.response?.data?.message||'Could not save this image.')}finally{setBusy('')}}
  async function remove(slot){setBusy(slot);setMessage('');try{const{data}=await api.delete(`/platform/admin/site-images/${slot}`);setImages(data.homeImages||{...images,[slot]:''});setMessage(data.message||'Homepage image removed.')}catch(error){setMessage(error.response?.data?.message||'Could not remove this image.')}finally{setBusy('')}}
  const slots=[['hero','Hero image','Large feature image beside the homepage introduction.'],['courseCover','Default course card image','Shown on course cards when a course has no custom cover.']];
  return <section className="dash-panel homepage-image-editor"><div className="admin-catalog-heading"><div><span className="overview-kicker">HOMEPAGE VISUALS</span><h2>Use your own images</h2><p>Upload your preferred artwork for the hero and default course cards. Course-specific covers still take priority.</p></div></div><div className="homepage-image-grid">{slots.map(([slot,title,description])=><article className="homepage-image-card" key={slot}><div className="homepage-image-preview">{images[slot]?<img src={assetUrl(images[slot])} alt={`${title} preview`}/>:<span><ImagePlus size={24}/><small>Current default image</small></span>}</div><div className="homepage-image-copy"><h3>{title}</h3><p>{description}</p><form onSubmit={event=>save(event,slot)}><label>Choose image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>setFiles(current=>({...current,[slot]:event.target.files?.[0]||null}))}/><small>JPG, PNG, or WebP · up to 15 MB{files[slot]?` · ${files[slot].name}`:''}</small></label><div className="homepage-image-actions"><button className="button button-dark" disabled={busy===slot||!files[slot]}>{busy===slot?'Saving…':'Upload image'} <ArrowRight size={14}/></button>{images[slot]&&<button type="button" className="homepage-image-remove" disabled={busy===slot} onClick={()=>remove(slot)}><Trash2 size={14}/> Reset to default</button>}</div></form></div></article>)}</div>{message&&<p className="admin-catalog-message" role="status">{message}</p>}</section>;
}

function SocialLinksEditor() {
  const [links, setLinks] = useState(Object.fromEntries(socialItems.map(([key]) => [key, ''])));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/platform/public-settings').then(({ data }) => setLinks(current => ({ ...current, ...(data.socialLinks || {}) }))).catch(() => {}); }, []);
  async function save(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { const { data } = await api.put('/platform/admin/public-settings', { socialLinks: links }); setLinks(current => ({ ...current, ...(data.socialLinks || {}) })); setMessage(data.message || 'Social links saved.'); }
    catch (error) { setMessage(error.response?.data?.message || 'Could not save social links.'); }
    finally { setBusy(false); }
  }
  return <section className="dash-panel admin-social-editor"><div className="admin-catalog-heading"><div><span className="overview-kicker">PUBLIC HOMEPAGE</span><h2>Social media links</h2><p>Icons appear in the homepage footer for the accounts you configure.</p></div></div><form onSubmit={save}><div className="admin-social-grid">{socialItems.map(([key, label, Icon]) => <label key={key}><span><Icon size={17}/>{label}</span><input type="url" value={links[key] || ''} onChange={event => setLinks(current => ({ ...current, [key]: event.target.value }))} placeholder={`https://${key === 'youtube' ? 'youtube.com' : `${key}.com`}/...`} /></label>)}</div><div className="admin-social-actions"><small>Use the full HTTPS URL for each official academy profile. Blank fields stay hidden.</small><button className="button button-dark" disabled={busy}>{busy ? 'Saving…' : 'Save social links'} <ArrowRight size={15}/></button></div></form>{message && <p className="admin-catalog-message" role="status">{message}</p>}</section>;
}

function ManageCourse({ course, act }) {
  const [detail, setDetail] = useState(null), [loading, setLoading] = useState(false), [error, setError] = useState('');
  async function toggle() {
    if (detail) { setDetail(null); return; }
    setLoading(true); setError('');
    try { const { data } = await coursesApi.get(course._id); setDetail(data.data); }
    catch (err) { setError(err.response?.data?.message || 'Could not load the course curriculum.'); }
    finally { setLoading(false); }
  }
  const refreshDetail = async action => { await act(action); if (detail) { try { const { data } = await coursesApi.get(course._id); setDetail(data.data); } catch { /* The parent refresh still updates the catalog. */ } } };
  return <div className="admin-course-manage"><button className="button button-light" type="button" onClick={toggle} disabled={loading}>{loading ? 'Loading·' : detail ? 'Close management' : 'Manage course and topics'}</button>{error && <p className="assessment-error">{error}</p>}{detail && <CourseManagement course={detail} act={refreshDetail}/>}</div>;
}

export default function AdminCourseCatalog({ courses = [], act, refresh }) {
  const [form, setForm] = useState(freshCourse), [teachers, setTeachers] = useState([]), [message, setMessage] = useState(''), [knowledge, setKnowledge] = useState([]), [coverFile, setCoverFile] = useState(null);
  useEffect(() => { api.get('/platform/admin/users').then(({ data }) => setTeachers((data.data || []).filter(user => user.role === 'teacher' && user.status === 'active'))).catch(() => setTeachers([])); api.get('/platform/knowledge').then(({ data }) => setKnowledge(data.data || [])).catch(() => {}); }, []);
  async function createCourse(event) {
    event.preventDefault(); setMessage('');
    await act(async () => {
      const payload = { ...form, price: Number(form.price), enrollmentLimit: form.enrollmentLimit ? Number(form.enrollmentLimit) : null, published: true, teacher: form.teacher || undefined, learningObjectives: form.objectivesText.split(/\r?\n/).map(item => item.trim()).filter(Boolean), prerequisites: form.prerequisitesText.split(/\r?\n/).map(item => item.trim()).filter(Boolean) }; delete payload.objectivesText; delete payload.prerequisitesText;
      const { data } = await api.post('/courses', payload);
      if (coverFile) { const upload = new FormData(); upload.append('file', coverFile); await api.put(`/courses/${data.data._id}/cover`, upload); }
      setMessage(`${data.data.title} is published. Add lesson topics and materials to complete its course page.`);
      setCoverFile(null); setForm(freshCourse);
    });
  }
  return <div className="admin-course-workspace">
    <section className="dash-panel admin-create-course"><div className="admin-catalog-heading"><div><span className="overview-kicker">COURSE CATALOG</span><h2>Add a course to the homepage</h2><p>Published courses appear in the public catalog. Add the lesson topics and resources after creating the course.</p></div><span className="admin-course-total">{courses.length} listed</span></div>
      <form onSubmit={createCourse}><div className="admin-course-form-grid"><label>Course title<input list="academy-course-title-suggestions" required minLength="3" maxLength="120" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="e.g. Full Stack Web Development"/><datalist id="academy-course-title-suggestions"><option value="Full Stack Web Development"/><option value="Python Programming"/><option value="English Language"/><option value="Arabic Language"/><option value="Amharic Language"/><option value="Afaan Oromo Language"/></datalist></label><label>Category<input list="academy-course-category-suggestions" required minLength="2" maxLength="80" value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}/><datalist id="academy-course-category-suggestions">{[...new Set([...knowledge.filter(item => item.type === 'category').map(item => item.name), 'Development','Programming','Languages','Design','Computer Skills'])].map(value => <option key={value} value={value}/>)}</datalist></label><label>Teaching language<select value={form.language} onChange={event => setForm({ ...form, language: event.target.value })}>{[...new Set([...knowledge.filter(item => item.type === 'language').map(item => item.name), 'English','Afaan Oromo','Amharic','Arabic'])].map(value => <option key={value}>{value}</option>)}</select></label><label>Level<select value={form.level} onChange={event => setForm({ ...form, level: event.target.value })}>{[...new Set([...knowledge.filter(item => item.type === 'level').map(item => item.name), 'Beginner','Intermediate','Advanced'])].map(value => <option key={value}>{value}</option>)}</select></label><label>Price ({import.meta.env.VITE_CURRENCY || 'ETB'})<input type="number" min="0" step="0.01" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })}/></label><label>Instructor (optional)<select value={form.teacher} onChange={event => setForm({ ...form, teacher: event.target.value })}><option value="">Dalo Academy</option>{teachers.map(teacher => <option key={teacher._id} value={teacher._id}>{teacher.name}</option>)}</select></label><label className="admin-course-wide">Description<textarea required minLength="20" maxLength="3000" rows="3" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Explain what learners will gain from this course."/></label><label className="admin-course-wide">Cover image URL (optional)<input type="url" value={form.image} onChange={event => setForm({ ...form, image: event.target.value })} placeholder="https://..."/></label><label className="admin-course-wide">Cover image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setCoverFile(event.target.files?.[0] || null)}/><small>JPG, PNG, or WebP up to 10 MB{coverFile ? ` � ${coverFile.name}` : ""}</small></label><label>Subcategory (optional)<input maxLength="100" value={form.subcategory} onChange={event => setForm({ ...form, subcategory: event.target.value })} placeholder="For example, Frontend development"/></label><label>Course duration (optional)<input maxLength="100" value={form.duration} onChange={event => setForm({ ...form, duration: event.target.value })} placeholder="For example, 12 weeks"/></label><label>Enrollment limit (optional)<input type="number" min="1" value={form.enrollmentLimit} onChange={event => setForm({ ...form, enrollmentLimit: event.target.value })} placeholder="Leave empty for no limit"/></label><label className="admin-course-wide">Learning objectives (one per line)<textarea rows="3" maxLength="3000" value={form.objectivesText} onChange={event => setForm({ ...form, objectivesText: event.target.value })} placeholder="What learners will be able to do after this course"/></label><label className="admin-course-wide">Prerequisites (one per line)<textarea rows="2" maxLength="2000" value={form.prerequisitesText} onChange={event => setForm({ ...form, prerequisitesText: event.target.value })} placeholder="Optional knowledge or skills learners should have first"/></label></div><button className="button button-dark">Publish course <ArrowRight size={15}/></button></form>{message && <p className="admin-catalog-message" role="status">{message}</p>}
    </section>
    <HomepageImagesEditor/>
    <section className="dash-panel admin-course-list"><div className="admin-catalog-heading"><div><span className="overview-kicker">PUBLISHED</span><h2>Homepage courses</h2><p>Manage course details, lesson topics, and teaching materials.</p></div></div>{courses.map(course => <article className="admin-course-row" key={course._id}><div><span className="course-chip">{course.category} · {course.language}</span><h3>{course.title}</h3><small>{course.teacher || 'Dalo Academy'} · {course.lessons || 0} lessons · {Number(course.price) > 0 ? `${course.price} ${import.meta.env.VITE_CURRENCY || 'ETB'}` : 'Free'}</small>{course.lessonTitles?.length > 0 && <p className="admin-course-topic-preview">{course.lessonTitles.slice(0,5).join(' · ')}</p>}</div><ManageCourse course={course} act={act}/></article>)}{!courses.length && <p>No published courses yet. Add one above to show it on the homepage.</p>}</section>
    <SocialLinksEditor/>
  </div>;
}
