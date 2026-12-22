import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, LifeBuoy, MessageSquareText, Search, Send } from 'lucide-react';
import { api } from './services/api';
import { apiAssetUrl } from './services/urls';

const categories = [
  ['course-question', 'Course question'], ['complaint', 'Complaint or feedback'],
  ['technical', 'Technical issue'], ['payment', 'Payment question'], ['other', 'Other help'],
];
const statusLabel = value => ({ open: 'Open', pending: 'Pending', 'in-progress': 'In progress', resolved: 'Resolved', closed: 'Closed' }[value] || value);

function Conversation({ ticket, role, act }) {
  const [reply, setReply] = useState('');
  const staff = role === 'admin' || (role === 'teacher' && ticket.course);
  return <section className="support-conversation">
    <header className="support-conversation-head"><div><span className="support-category">{categories.find(([value]) => value === ticket.category)?.[1] || 'Support'}</span><h2>{ticket.subject}</h2><small>{ticket.ticketNumber || 'Support ticket'} · {ticket.student?.name || 'Learner'}{ticket.course?.title ? ` · ${ticket.course.title}` : ' · Academy support'}</small></div><span className={`support-status status-${ticket.status}`}>{statusLabel(ticket.status)}</span></header>
    <div className="support-thread">{ticket.messages.map((message, index) => { const avatar = message.senderRole === 'admin' ? '' : ticket.student?.avatar; return <article className={`support-message ${message.senderRole === role ? 'mine' : ''}`} key={message._id || `${message.sender}-${index}`}><div className="support-message-avatar">{avatar ? <img src={apiAssetUrl(avatar)} alt=""/> : message.senderName?.slice(0, 1)?.toUpperCase()}</div><div className="support-message-body"><b>{message.senderName} <small>{message.senderRole}</small></b><p>{message.text}</p><time>{new Date(message.createdAt).toLocaleString()}</time></div></article>; })}</div>
    {staff && <label className="support-status-control">Conversation status<select value={ticket.status} onChange={event => act(() => api.patch(`/platform/support/${ticket._id}/status`, { status: event.target.value }))}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>}
    <form className="support-reply" onSubmit={event => { event.preventDefault(); const text = reply.trim(); if (!text) return; act(async () => { await api.post(`/platform/support/${ticket._id}/replies`, { text }); setReply(''); }); }}><textarea value={reply} onChange={event => setReply(event.target.value)} maxLength={5000} rows={3} placeholder={staff ? 'Write a helpful reply…' : 'Reply to this conversation…'} aria-label={`Reply to ${ticket.subject}`} required/><button className="button button-dark" disabled={!reply.trim()}><Send size={15}/> Send reply</button></form>
  </section>;
}

export default function Support({ role, viewerId, tickets = [], courses = [], act }) {
  const [subject, setSubject] = useState(''), [category, setCategory] = useState('other'), [courseId, setCourseId] = useState(''), [message, setMessage] = useState('');
  const [selectedId, setSelectedId] = useState(''), [search, setSearch] = useState(''), [status, setStatus] = useState('all'), [categoryFilter, setCategoryFilter] = useState('all'), [senderFilter, setSenderFilter] = useState('all'), [dateFrom, setDateFrom] = useState(''), [dateTo, setDateTo] = useState(''), [createdMessage, setCreatedMessage] = useState('');
  const admin = role === 'admin', canCompose = role === 'student' || role === 'teacher';
  const filtered = useMemo(() => tickets.filter(ticket => {
    const term = search.trim().toLowerCase();
    return (!term || `${ticket.ticketNumber || ''} ${ticket.subject} ${ticket.student?.name || ''} ${ticket.messages?.at(-1)?.text || ''}`.toLowerCase().includes(term))
      && (status === 'all' || ticket.status === status)
      && (categoryFilter === 'all' || ticket.category === categoryFilter)
      && (senderFilter === 'all' || (ticket.requesterRole || 'student') === senderFilter)
      && (!dateFrom || new Date(ticket.createdAt) >= new Date(dateFrom)) && (!dateTo || new Date(ticket.createdAt) < new Date(dateTo + 'T23:59:59'));
  }), [tickets, search, status, categoryFilter, senderFilter, dateFrom, dateTo]);
  const selected = filtered.find(ticket => ticket._id === selectedId) || filtered[0];
  const isUnread = item => item.senderRole !== role && !(item.readBy || []).some(id => String(id) === String(viewerId));
  const unreadCount = tickets.reduce((sum, ticket) => sum + ticket.messages.filter(isUnread).length, 0);
  const openCount = tickets.filter(ticket => !['resolved', 'closed'].includes(ticket.status)).length;
  async function createTicket(event) {
    event.preventDefault();
    await act(async () => {
      const { data } = await api.post('/platform/support', { subject, category, courseId: courseId || undefined, message });
      setCreatedMessage(data.message || `Ticket ${data.data?.ticketNumber || ''} sent.`);
      setSelectedId(data.data?._id || ''); setSubject(''); setMessage(''); setCourseId('');
    });
  }
  return <div className="support-workspace">
    <section className="dash-panel support-intro"><span className="support-intro-icon"><LifeBuoy size={22}/></span><div><h2>{admin ? 'Contact messages' : role === 'teacher' ? 'Contact academy support' : 'Contact support'}</h2><p>{admin ? 'Review private student and teacher conversations, reply, and track their status.' : 'Send a private message, follow replies, and track each request here.'}</p></div><b>{openCount} open · {unreadCount} unread</b></section>
    <div className="support-toolbar"><label><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tickets, people, messages" aria-label="Search support messages"/></label>{admin && <><select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option>{['pending','open','in-progress','resolved','closed'].map(item => <option key={item} value={item}>{statusLabel(item)}</option>)}</select><select aria-label="Filter by category" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}><option value="all">All categories</option>{categories.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><select aria-label="Filter by sender" value={senderFilter} onChange={event => setSenderFilter(event.target.value)}><option value="all">All senders</option><option value="student">Students</option><option value="teacher">Teachers</option></select><label className="support-date-filter">From<input type="date" value={dateFrom} onChange={event => setDateFrom(event.target.value)}/></label><label className="support-date-filter">To<input type="date" value={dateTo} onChange={event => setDateTo(event.target.value)}/></label></>}</div>
    {createdMessage && <p className="support-created-message" role="status"><CheckCircle2 size={16}/>{createdMessage}</p>}
    <div className="support-columns">
      <aside className="support-inbox"><header><h2>{admin ? 'Inbox' : 'Your conversations'}</h2><span>{filtered.length}</span></header>{filtered.map(ticket => { const unread = ticket.messages.some(isUnread); const latest = ticket.messages?.at(-1); return <button type="button" key={ticket._id} className={`support-inbox-row ${selected?._id === ticket._id ? 'selected' : ''}`} onClick={() => { setSelectedId(ticket._id); act(() => api.post('/platform/support/' + ticket._id + '/read')); }}><span className="support-inbox-avatar">{ticket.student?.avatar ? <img src={apiAssetUrl(ticket.student.avatar)} alt=""/> : ticket.student?.name?.slice(0,1)?.toUpperCase() || '?'}</span><span className="support-inbox-copy"><b>{ticket.student?.name || 'Learner'}{unread && <i/>}</b><small>{ticket.ticketNumber} · {ticket.subject}</small><em>{latest?.text || ''}</em></span><span className={`support-status status-${ticket.status}`}>{statusLabel(ticket.status)}</span></button>; })}{!filtered.length && <p className="support-inbox-empty">No conversations match these filters.</p>}</aside>
      <main className="support-detail">{selected ? <Conversation key={selected._id} ticket={selected} role={role} act={act}/> : <div className="support-detail-empty"><MessageSquareText size={28}/><b>Select a conversation</b><span>Open a ticket from the inbox to read the full conversation.</span></div>}
        {canCompose && <section className="dash-panel support-compose"><h2><MessageSquareText size={18}/> Start a new conversation</h2><form onSubmit={createTicket}><div className="form-split"><label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Related course (optional)<select value={courseId} required={role==='student'&&category==='course-question'} onChange={event => setCourseId(event.target.value)}><option value="">{role==='student'&&category==='course-question'?'Choose an enrolled course':'Academy support'}</option>{courses.map(course => course && <option key={course._id} value={course._id}>{course.title}</option>)}</select></label></div><label>Subject<input value={subject} onChange={event => setSubject(event.target.value)} minLength={4} maxLength={160} required placeholder="A short summary"/></label><label>Message<textarea value={message} onChange={event => setMessage(event.target.value)} minLength={5} maxLength={5000} required placeholder="Tell us how we can help…"/></label><button className="button button-dark"><ArrowRight size={15}/> Send message</button></form></section>}
      </main>
    </div>
  </div>;
}
