import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, Facebook,
  FileText, Globe2, GraduationCap, Images, Instagram, Linkedin, Menu, MonitorPlay, Play, Search,
  Send, Sparkles, Star, Users, Video, X, Youtube, Twitter,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api, coursesApi } from './services/api';
import { apiAssetUrl } from './services/urls';
import { LanguageSelect, getLanguage, t } from './services/preferences.jsx';

const fallbackCover = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85';
const currency = import.meta.env.VITE_CURRENCY || 'ETB';
const publicAssetUrl = apiAssetUrl;
const socialItems = [
  ['facebook','Facebook',Facebook],['youtube','YouTube',Youtube],['telegram','Telegram',Send],
  ['linkedin','LinkedIn',Linkedin],['x','X',Twitter],['instagram','Instagram',Instagram],
];

function App() {
  const navigate = useNavigate();
  const [language, setLanguageState] = useState(getLanguage());
  const [courses, setCourses] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [socialLinks, setSocialLinks] = useState({});
  const [homeImages, setHomeImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('All courses');
  const [languageFilter, setLanguageFilter] = useState('All languages');
  const [levelFilter, setLevelFilter] = useState('All levels');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const update = () => setLanguageState(getLanguage());
    window.addEventListener('dalo-language-change', update);
    return () => window.removeEventListener('dalo-language-change', update);
  }, []);

  useEffect(() => {
    api.get('/platform/public-settings').then(({ data }) => { setSocialLinks(data.socialLinks || {}); setHomeImages(data.homeImages || {}); }).catch(() => {});
    api.get('/platform/knowledge').then(({ data }) => setKnowledge(data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    coursesApi.list()
      .then(({ data }) => { if (active) setCourses(data?.data || []); })
      .catch(error => { if (active) setLoadError(error.response?.data?.message || 'Courses are temporarily unavailable. Please try again shortly.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => [...new Set([...courses.map(course => course.category), ...knowledge.filter(item => item.type === 'category').map(item => item.name)].filter(Boolean))].sort(), [courses, knowledge]);
  const languages = useMemo(() => [...new Set([...courses.map(course => course.language), ...knowledge.filter(item => item.type === 'language').map(item => item.name)].filter(Boolean))].sort(), [courses, knowledge]);
  const directoryItems = useMemo(() => knowledge.filter(item => ['subject','program','curriculum','grade','textbook','chapter','level','path'].includes(item.type)), [knowledge]);
  const levels = useMemo(() => [...new Set(courses.map(course => course.level).filter(Boolean))].sort(), [courses]);
  const visibleCourses = useMemo(() => courses.filter(course => {
    const matchesCategory = filter === 'All courses' || course.category === filter;
    const matchesLanguage = languageFilter === 'All languages' || course.language === languageFilter;
    const matchesLevel = levelFilter === 'All levels' || course.level === levelFilter;
    const needle = query.trim().toLowerCase();
    const matchesSearch = !needle || `${course.title} ${course.category} ${course.teacher || ''} ${course.description || ''} ${(course.lessonTitles || []).join(' ')}`.toLowerCase().includes(needle);
    return matchesCategory && matchesLanguage && matchesLevel && matchesSearch;
  }), [courses, filter, languageFilter, levelFilter, query]);
  const instructors = useMemo(() => {
    const byName = new Map();
    courses.forEach(course => {
      const name = course.teacher?.trim();
      if (name && !byName.has(name)) byName.set(name, course);
    });
    return [...byName.entries()].map(([name, course]) => ({ name, course })).slice(0, 4);
  }, [courses]);

  async function chooseCourse(course) {
    if (!localStorage.getItem('dalo_token')) {
      setNotice('Log in to enroll or create a payment request for this course.');
      navigate('/login');
      return;
    }
    if (Number(course.price) > 0) {
      navigate(`/dashboard?tab=courses&courseId=${encodeURIComponent(course._id)}`);
      return;
    }
    try {
      await coursesApi.enroll(course._id);
      setNotice(`You are enrolled in ${course.title}. Open your dashboard to start learning.`);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not complete enrollment. Please try again.');
    }
  }

  const authenticated = Boolean(localStorage.getItem('dalo_token'));
  const spotlight = courses[0];

  return <div className="home-page" data-language={language}>
    <header className="topbar home-topbar">
      <Link to="/" className="brand" aria-label="Dalo Academy home"><span className="brand-mark"><GraduationCap size={22}/></span><span>Dalo<span className="brand-light">Academy</span></span></Link>
      <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Main navigation">
        <a href="#learn" onClick={() => setMenuOpen(false)}>Courses</a>
        <a href="#subjects" onClick={() => setMenuOpen(false)}>Subjects</a>
        <a href="#languages" onClick={() => setMenuOpen(false)}>Languages</a>
        {knowledge.some(item => item.type === 'announcement') && <a href="#announcements" onClick={() => setMenuOpen(false)}>Announcements</a>}
        <a href="#teachers" onClick={() => setMenuOpen(false)}>{t('Teachers')}</a>
        <a href="#experience" onClick={() => setMenuOpen(false)}>Learning experience</a>
        <Link to="/about" onClick={() => setMenuOpen(false)}>{t('About us')}</Link>
        <LanguageSelect className="mobile-language"/>
      </nav>
      <div className="top-actions home-top-actions"><LanguageSelect className="language"/><Link to={authenticated ? '/dashboard' : '/login'} className="login-link">{authenticated ? 'My dashboard' : t('Log in')}</Link><Link to="/register" className="button button-dark button-small">{t('Get started')} <ArrowUpRight size={15}/></Link></div>
      <button className="menu-btn" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main>
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="home-eyebrow"><span/> KNOWLEDGE FOR EVERY NEXT STEP</div>
          <h1>Learn Anything.<br/><em>From Anywhere.</em></h1>
          <p>DaloOnline Academy is your knowledge platform for languages, technology, school education, professional skills, and lifelong learning.</p>
          <div className="home-hero-actions"><a className="button button-dark" href="#learn">Explore knowledge <ArrowRight size={17}/></a><Link className="home-secondary-link" to="/register"><span><Play size={13} fill="currentColor"/></span> Start learning free</Link></div>
          <div className="home-hero-note"><Check size={15}/> Courses, lessons, and learning materials in one place</div>
        </div>
        <div className="home-hero-visual">
          <div className="home-visual-orbit orbit-one"/><div className="home-visual-orbit orbit-two"/>
          <div className="home-hero-image"><img src={publicAssetUrl(homeImages.hero) || spotlight?.image || fallbackCover} alt="DaloOnline Academy learners"/></div>
          <div className="home-floating-card home-float-course"><span className="home-float-icon"><BookOpen size={17}/></span><span><b>{spotlight?.title || 'Learn something new'}</b><small>{spotlight ? `${spotlight.category} · ${spotlight.level}` : 'Find a course that fits your goals'}</small></span><ChevronRight size={17}/></div>
          <div className="home-floating-card home-float-live"><span className="home-live-dot"/><span><b>Learn together</b><small>Lessons and live classrooms</small></span></div>
          <div className="home-visual-caption"><Sparkles size={15}/> One lesson at a time</div>
        </div>
      </section>

      {knowledge.some(item => item.type === 'gallery' && (item.asset?.mimetype?.startsWith('image/') || item.image)) && <section className="home-gallery"><div className="home-section-heading"><div><span className="home-eyebrow">LIFE AT DALOONLINE</span><h2>Our learning community</h2><p>Stories, events, and moments from the academy.</p></div><Images size={24}/></div><div className="home-gallery-grid">{knowledge.filter(item => item.type === 'gallery' && (item.asset?.mimetype?.startsWith('image/') || item.image)).slice(0, 12).map(item => <figure className="home-gallery-card" key={item._id}><img src={publicAssetUrl(item.image || item.url)} alt={item.description || item.name} loading="lazy"/><figcaption style={{'--gallery-caption-size':`${item.textSize||16}px`}}><b>{item.name}</b>{item.description && <span>{item.description}</span>}</figcaption></figure>)}</div></section>}

      <section className="home-proof-strip" aria-label="Learning formats">
        <span className="home-proof-heading">A connected learning experience</span>
        <span><MonitorPlay size={17}/> Video lessons</span><span><FileText size={17}/> Course materials</span><span><Video size={17}/> Live classrooms</span><span><Globe2 size={17}/> Multiple languages</span>
      </section>

      {(knowledge.some(item => item.type === 'announcement') || knowledge.some(item => item.type === 'resource')) && <section className="home-updates" id="announcements"><div className="home-section-heading"><div><span className="home-eyebrow">ACADEMY UPDATES</span><h2>New from DaloOnline</h2><p>Announcements and learning resources published by the academy.</p></div></div><div className="home-updates-grid">{knowledge.filter(item => item.type === 'announcement').slice(0, 3).map(item => <article className="home-update-card" key={item._id}>{(item.image || (item.asset?.mimetype?.startsWith('image/') ? item.url : '')) && <img src={publicAssetUrl(item.image || item.url)} alt="" loading="lazy"/>}<span className="home-update-kind">ANNOUNCEMENT</span><h3>{item.name}</h3>{item.description && <p>{item.description}</p>}<small>{new Date(item.createdAt).toLocaleDateString()}</small>{item.url && <a href={publicAssetUrl(item.url)} target="_blank" rel="noreferrer">View details <ArrowRight size={14}/></a>}</article>)}{knowledge.filter(item => item.type === 'resource').slice(0, 3).map(item => <article className="home-update-card home-resource-card" key={item._id}>{(item.image || (item.asset?.mimetype?.startsWith('image/') ? item.url : '')) && <img src={publicAssetUrl(item.image || item.url)} alt="" loading="lazy"/>}<span className="home-update-kind">LEARNING RESOURCE</span><h3>{item.name}</h3>{item.description && <p>{item.description}</p>}{item.url && <a href={publicAssetUrl(item.url)} target="_blank" rel="noreferrer">Open resource <ArrowRight size={14}/></a>}</article>)}</div></section>}

      {directoryItems.length > 0 && <section className="home-directory"><div className="home-section-heading"><div><span className="home-eyebrow">ACADEMY KNOWLEDGE DIRECTORY</span><h2>Explore programs and learning structures</h2><p>Browse the curricula, subjects, grades, and learning paths published by the academy.</p></div></div><div className="home-directory-grid">{directoryItems.slice(0, 12).map(item => { const parent = knowledge.find(entry => entry._id === item.parent); return <article className="home-directory-card" key={item._id}><span>{item.type.toUpperCase()}{item.country ? ` · ${item.country}` : ''}</span><h3>{item.name}</h3>{parent && <small>Under {parent.name}</small>}{item.description && <p>{item.description}</p>}{item.url && <a href={publicAssetUrl(item.url)} target="_blank" rel="noreferrer">Open material <ArrowRight size={14}/></a>}{['subject','program','path'].includes(item.type) && <button type="button" onClick={() => { setQuery(item.name); setFilter('All courses'); document.getElementById('learn')?.scrollIntoView({ behavior: 'smooth' }); }}>Find related courses <ArrowRight size={14}/></button>}</article>; })}</div></section>}

      <section className="home-courses" id="learn">
        <div className="home-section-heading"><div><span className="home-eyebrow">COURSE CATALOG</span><h2>Find a course that moves you forward.</h2><p>Explore published courses from DaloOnline instructors.</p></div><div className="home-course-count"><b>{loading ? '—' : courses.length}</b><span>{courses.length === 1 ? 'course available' : 'courses available'}</span></div></div>
        <div className="home-course-controls">
          <label className="home-search"><Search size={17}/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search courses, subjects, or teachers" aria-label="Search courses"/></label>
          <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter courses by category"><option>All courses</option>{categories.map(category => <option key={category}>{category}</option>)}</select>
          <select value={languageFilter} onChange={event => setLanguageFilter(event.target.value)} aria-label="Filter courses by language"><option>All languages</option>{languages.map(item => <option key={item}>{item}</option>)}</select>
          <select value={levelFilter} onChange={event => setLevelFilter(event.target.value)} aria-label="Filter courses by level"><option>All levels</option>{levels.map(item => <option key={item}>{item}</option>)}</select>
        </div>
        {loadError && <div className="home-course-message" role="alert">{loadError}</div>}
        {loading && <div className="home-course-grid" aria-label="Loading courses">{[0,1,2].map(item => <div className="home-course-skeleton" key={item}><span/><i/><i/><i/></div>)}</div>}
        {!loading && !loadError && visibleCourses.length > 0 && <div className="home-course-grid">{visibleCourses.map((course, index) => <motion.article className="home-course-card" key={course._id} initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:'0px 0px -30px 0px'}} transition={{delay:Math.min(index,4)*.045}}>
          <div className="home-course-cover"><img src={course.image || publicAssetUrl(homeImages.courseCover) || fallbackCover} alt="" loading="lazy"/><span>{course.category}</span></div>
          <div className="home-course-card-body"><div className="home-course-meta"><span>{course.level}</span><span>{course.language}</span></div><h3>{course.title}</h3><p className="home-course-instructor"><span className="home-instructor-avatar" style={{background:course.color || '#e8e9ff'}}>{course.avatar || course.teacher?.split(' ').map(part => part[0]).join('').slice(0,2)}</span>{course.teacher || 'Dalo Academy instructor'}</p>
            <div className="home-course-facts"><span>{Number(course.lessons) || 0} lessons</span>{Number(course.rating) > 0 && <span><Star size={14} fill="currentColor"/> {Number(course.rating).toFixed(1)}</span>}{Number(course.students) > 0 && <span><Users size={14}/> {Number(course.students).toLocaleString()}</span>}</div>
            {course.lessonTitles?.length > 0 && <div className="home-course-topics"><small>Inside this course</small><div>{course.lessonTitles.slice(0,5).map((topic,index)=><span key={`${topic}-${index}`}>{topic}</span>)}</div></div>}
            <div className="home-course-bottom"><b>{Number(course.price) > 0 ? `${Number(course.price).toLocaleString()} ${currency}` : 'Free'}</b><button onClick={() => chooseCourse(course)}>{Number(course.price) > 0 ? 'Payment options' : 'Enroll now'} <ArrowRight size={15}/></button></div>
          </div>
        </motion.article>)}</div>}
        {!loading && !loadError && visibleCourses.length === 0 && <div className="home-empty-courses"><span><Search size={22}/></span><h3>{courses.length ? 'No courses match those filters' : 'New courses are on the way'}</h3><p>{courses.length ? 'Try a different search or clear one of the filters.' : 'Published courses will appear here as instructors add them.'}</p>{courses.length > 0 && <button onClick={() => {setQuery('');setFilter('All courses');setLanguageFilter('All languages');setLevelFilter('All levels')}}>Clear filters</button>}</div>}
        {!loading && courses.length > 0 && <p className="home-catalog-note">Course listings and details come from the DaloOnline course catalog.</p>}
      </section>

      <section className="home-program-areas" aria-labelledby="program-areas-title"><div className="home-section-heading"><div><span className="home-eyebrow">PROGRAMS AND SUBJECTS</span><h2 id="program-areas-title">Build practical skills. Learn a language.</h2><p>Explore the subjects DaloOnline Academy teaches. Course cards above show the published courses and topics currently in the catalog.</p></div></div><div className="home-program-grid"><article className="home-program-card"><span className="home-program-number">01 · DEVELOPMENT</span><h3>Full Stack Development</h3><p>Build a foundation across the web stack.</p><div className="home-program-tags">{['HTML','CSS','JavaScript','Python'].map(topic=><button key={topic} onClick={()=>{setQuery(topic);setFilter('All courses');document.getElementById('learn')?.scrollIntoView({behavior:'smooth'})}}>{topic}</button>)}</div></article><article className="home-program-card"><span className="home-program-number">02 · PROGRAMMING</span><h3>Python Programming</h3><p>Practice programming fundamentals and create useful projects.</p><div className="home-program-tags">{['Python basics','Logic','Projects'].map(topic=><button key={topic} onClick={()=>{setQuery(topic==='Python basics'?'Python':topic);setFilter('All courses');document.getElementById('learn')?.scrollIntoView({behavior:'smooth'})}}>{topic}</button>)}</div></article><article className="home-program-card home-program-languages" id="languages"><span className="home-program-number">03 · SPOKEN LANGUAGES</span><h3>Learn to communicate</h3><p>Explore language courses from beginner foundations to confident communication.</p><div className="home-program-tags">{(languages.length ? languages : []).map(item=><button key={item} onClick={()=>{setQuery(item);setFilter('All courses');document.getElementById('learn')?.scrollIntoView({behavior:'smooth'})}}>{item}</button>)}</div></article></div></section>

      <section className="home-experience" id="experience"><div className="home-experience-copy"><span className="home-eyebrow">LEARN IN A WAY THAT WORKS FOR YOU</span><h2>Everything you need to keep making progress.</h2><p>Move through organized lessons, practice what you learn, and get support from your teachers along the way.</p><Link to={authenticated ? '/dashboard' : '/register'} className="button home-button-white">{authenticated ? 'Go to your dashboard' : 'Create your free account'} <ArrowRight size={16}/></Link></div><div className="home-experience-grid"><article><span className="experience-icon exp-blue"><MonitorPlay size={20}/></span><h3>Video lessons</h3><p>Learn through course videos and move at your own pace.</p></article><article><span className="experience-icon exp-teal"><FileText size={20}/></span><h3>Useful materials</h3><p>Open course PDFs and learning resources alongside lessons.</p></article><article><span className="experience-icon exp-violet"><Video size={20}/></span><h3>Live classrooms</h3><p>Join scheduled instructor-led classes from your dashboard.</p></article><article><span className="experience-icon exp-amber"><Check size={20}/></span><h3>Track your progress</h3><p>Mark lessons complete and see your progress update as you learn.</p></article></div></section>

      {categories.length > 0 && <section className="home-paths" id="subjects"><div className="home-section-heading"><div><span className="home-eyebrow">EXPLORE BY SUBJECT</span><h2>Choose a direction. Start where you are.</h2><p>Browse real course areas currently available in the academy.</p></div></div><div className="home-category-grid">{categories.map((category,index) => <button key={category} onClick={() => {setFilter(category);document.getElementById('learn')?.scrollIntoView({behavior:'smooth'})}}><span className={`category-icon category-${index%4}`}><BookOpen size={19}/></span><span><b>{category}</b><small>{courses.filter(course => course.category === category).length} {courses.filter(course => course.category === category).length === 1 ? 'course' : 'courses'}</small></span><ArrowUpRight size={17}/></button>)}</div></section>}

      {instructors.length > 0 && <section className="home-teachers" id="teachers"><div className="home-section-heading"><div><span className="home-eyebrow">MEET THE INSTRUCTORS</span><h2>Learn from people who know their craft.</h2><p>These instructors are teaching published courses in the academy.</p></div><a href="#learn" className="home-text-link">Browse their courses <ArrowRight size={15}/></a></div><div className="home-teacher-grid">{instructors.map(({name,course})=><article key={name}><span className="home-teacher-avatar">{course.avatar ? <img src={course.avatar} alt=""/> : name.split(' ').map(part=>part[0]).join('').slice(0,2)}</span><div><h3>{name}</h3><p>{course.category} instructor</p><small>{course.title}</small></div><ArrowUpRight size={17}/></article>)}</div></section>}

      <section className="home-join"><div className="home-join-decoration"><Sparkles size={20}/></div><span className="home-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>Make room for what you can become.</h2><p>Join DaloOnline Academy and take your first step toward a new skill.</p><Link to={authenticated ? '/dashboard' : '/register'} className="button home-button-white">{authenticated ? 'Continue learning' : 'Get started for free'} <ArrowRight size={16}/></Link></section>
    </main>

    <footer className="home-footer"><div className="home-footer-main"><div className="home-footer-about"><Link to="/" className="brand"><span className="brand-mark"><GraduationCap size={22}/></span><span>Dalo<span className="brand-light">Academy</span></span></Link><p>Practical learning, supportive teachers, and room to grow.</p></div><div><b>Explore</b><a href="#learn">Courses</a><a href="#experience">Learning experience</a><Link to="/about">About Dalo</Link></div><div><b>Support</b><Link to="/help">Help and contact</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div><div><b>Learning languages</b>{languages.length ? languages.map(item=><span key={item}>{item}</span>) : <span>English · Afaan Oromo · Amharic · Arabic</span>}</div></div>{socialItems.some(([key])=>socialLinks[key])&&<div className="home-social-links" aria-label="DaloOnline social media">{socialItems.filter(([key])=>socialLinks[key]).map(([key,label,Icon])=><a key={key} href={socialLinks[key]} target="_blank" rel="noreferrer" aria-label={label} title={label}><Icon size={18}/></a>)}</div>}<div className="home-footer-bottom"><span>© {new Date().getFullYear()} DaloOnline Academy</span><span>Made with care in Ethiopia</span></div></footer>
    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
  </div>;
}

export default App;
