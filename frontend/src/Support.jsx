import { useState } from 'react';
import { api } from './services/api';
import { ArrowRight, CheckCircle2, LifeBuoy, MessageSquareText } from 'lucide-react';

const categories = [
  ['course-question', 'Message a course teacher'],
  ['complaint', 'Complaint or feedback'],
  ['technical', 'Technical issue'],
  ['payment', 'Payment question'],
  ['other', 'Other help'],
];

function Conversation({ ticket, role, act }) {
  const [reply, setReply] = useState('');
  const staff = role === 'admin' || role === 'teacher';
  return <article className="support-ticket">
    <header className="support-ticket-head"><div><span className="support-category">{categories.find(([value]) => value === ticket.category)?.[1] || 'Support'}</span><h3>{ticket.subject}</h3><small>{ticket.student?.name || 'Learner'}{ticket.course?.title ? ` · ${ticket.course.title}` : ' · Academy support'} · {new Date(ticket.updatedAt).toLocaleDateString()}</small></div><span className={`support-status status-${ticket.status}`}>{ticket.status.replace('-', ' ')}</span></header>
    <div className="support-thread">{ticket.messages.map((message, index) => <div className={`support-message ${message.senderRole === role ? 'mine' : ''}`} key={message._id || `${message.sender}-${index}`}><b>{message.senderName} <small>{message.senderRole}</small></b><p>{message.text}</p><time>{new Date(message.createdAt).toLocaleString()}</time></div>)}</div>
    {staff && <label className="support-status-control">Conversation status<select value={ticket.status} onChange={event => act(() => api.patch(`/platform/support/${ticket._id}/status`, { status: event.target.value }))}><option value="open">Open</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option></select></label>}
    {(ticket.status !== 'resolved' || !staff) && <form className="support-reply" onSubmit={event => { event.preventDefault(); const text = reply.trim(); if (!text) return; act(async () => { await api.post(`/platform/support/${ticket._id}/replies`, { text }); setReply(''); }); }}><input value={reply} onChange={event => setReply(event.target.value)} maxLength={5000} placeholder={staff ? 'Write a helpful reply…' : 'Add a reply…'} aria-label={`Reply to ${ticket.subject}`} required/><button className="button button-dark" disabled={!reply.trim()}><ArrowRight size={15}/> Reply</button></form>}
  </article>;
}

export default function Support({ role, tickets = [], courses = [], act }) {
  const [subject, setSubject] = useState(''), [category, setCategory] = useState('course-question'), [courseId, setCourseId] = useState(''), [message, setMessage] = useState('');
  const learner = role === 'student';
  return <div className="support-layout">
    <section className="dash-panel support-intro"><span className="support-intro-icon"><LifeBuoy size={22}/></span><div><h2>{learner ? 'How can we help?' : 'Learner support inbox'}</h2><p>{learner ? 'Send a private message to your course teacher or contact the academy team. You can follow every reply here.' : role === 'teacher' ? 'Reply to questions and feedback from learners in your courses.' : 'Review learner complaints, questions, and support requests across the academy.'}</p></div><b>{tickets.filter(ticket => ticket.status !== 'resolved').length} open</b></section>
    {learner && <section className="dash-panel support-compose"><h2><MessageSquareText size={18}/> Start a conversation</h2><form onSubmit={event => { event.preventDefault(); act(async () => { await api.post('/platform/support', { subject, category, courseId: category === 'course-question' ? courseId || undefined : courseId || undefined, message }); setSubject(''); setMessage(''); }); }}><div className="form-split"><label>What do you need help with?<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Related course (optional)<select value={courseId} required={category === "course-question"} onChange={event => setCourseId(event.target.value)}><option value="">{category === "course-question" ? "Choose an enrolled course" : "No course · Academy support"}</option>{courses.map(course => course && <option key={course._id} value={course._id}>{course.title}</option>)}</select></label></div><label>Subject<input value={subject} onChange={event => setSubject(event.target.value)} minLength={4} maxLength={160} required placeholder="A short summary"/></label><label>Message<textarea value={message} onChange={event => setMessage(event.target.value)} minLength={5} maxLength={5000} required placeholder="Tell us how we can help…"/></label><button className="button button-dark"><ArrowRight size={15}/> Send message</button></form></section>}
    <section className="support-list"><div className="support-list-head"><h2>{learner ? 'Your conversations' : 'Conversations'}</h2><span>{tickets.length} total</span></div>{tickets.map(ticket => <Conversation key={ticket._id} ticket={ticket} role={role} act={act}/>)}{!tickets.length && <div className="dash-panel support-empty"><CheckCircle2 size={21}/><b>{learner ? 'You’re all caught up' : 'No conversations to review'}</b><p>{learner ? 'Messages to teachers and academy support will appear here.' : 'New learner messages will appear here.'}</p></div>}</section>
  </div>;
}
