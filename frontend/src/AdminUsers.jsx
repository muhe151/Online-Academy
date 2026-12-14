import { useEffect, useMemo, useState } from 'react';
import { api } from './services/api';

export default function AdminUsers({ currentUserId }) {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  useEffect(() => { api.get('/platform/admin/users').then(({ data }) => setUsers(data.data || [])).catch(e => setError(e.response?.data?.message || 'Could not load users.')).finally(() => setLoading(false)); }, []);
  const visible = useMemo(() => users.filter(user => (role === 'all' || user.role === role) && `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase())), [users, role, query]);
  async function toggle(user) {
    setBusyId(String(user._id)); setError('');
    try { const status = user.status === 'active' ? 'suspended' : 'active'; const { data } = await api.patch(`/platform/admin/users/${user._id}/status`, { status }); setUsers(items => items.map(item => item._id === user._id ? { ...item, ...data.data } : item)); }
    catch (e) { setError(e.response?.data?.message || 'Could not update this account.'); }
    finally { setBusyId(''); }
  }
  return <section className="dash-panel"><div className="user-manager-head"><div><h2>People and access</h2><p>Review learner and teacher accounts. Suspended accounts can no longer sign in or use chat.</p></div><b>{users.length} accounts</b></div>
    <div className="user-filters"><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name or email"/><select value={role} onChange={e => setRole(e.target.value)}><option value="all">All roles</option><option value="student">Students</option><option value="teacher">Teachers</option><option value="admin">Admins</option></select></div>
    {error && <p className="assessment-error" role="alert">{error}</p>}{loading && <p>Loading accounts…</p>}{!loading && visible.map(user => <article className="user-row" key={user._id}><div className="user-avatar">{user.name?.slice(0, 1)?.toUpperCase()}</div><div className="user-row-info"><b>{user.name}</b><small>{user.email} · {user.role} · {user.country || '—'}</small><small>{user.teacherApplication && user.teacherApplication !== 'none' ? `Teacher application: ${user.teacherApplication} · ` : ''}Joined ${new Date(user.createdAt).toLocaleDateString()}</small></div><span className={`user-status ${user.status}`}>{user.status}</span><button disabled={busyId === String(user._id) || String(user._id) === String(currentUserId)} className={user.status === 'active' ? 'reject-btn' : 'approve-btn'} onClick={() => toggle(user)}>{busyId === String(user._id) ? 'Saving…' : user.status === 'active' ? 'Suspend' : 'Reactivate'}</button></article>)}
    {!loading && !visible.length && <p>No accounts match this search.</p>}
  </section>;
}
