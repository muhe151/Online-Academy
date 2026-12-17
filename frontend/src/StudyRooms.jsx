import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Copy, DoorOpen, LockKeyhole, Plus, Trash2, Users } from 'lucide-react';
import { api } from './services/api';
import './studyRooms.css';

export default function StudyRooms({ profile, courses = [], onJoin }) {
  const [rooms, setRooms] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState('private');
  const [courseId, setCourseId] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRooms = useCallback(async () => {
    try {
      const { data } = await api.get('/platform/study-rooms');
      setRooms(data.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load study rooms.');
    }
  }, []);

  useEffect(() => { loadRooms(); }, [loadRooms]);

  async function createRoom(event) {
    event.preventDefault();
    setWorking(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/platform/study-rooms', { title, description, privacy, courseId: courseId || undefined });
      setRooms(current => [data.data, ...current]);
      setTitle(''); setDescription(''); setCourseId(''); setPrivacy('private');
      setMessage(data.message || 'Study room created.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create this study room.');
    } finally {
      setWorking(false);
    }
  }

  async function joinWithCode(event) {
    event.preventDefault();
    setWorking(true);
    setError(''); setMessage('');
    try {
      const { data } = await api.post('/platform/study-rooms/join', { inviteCode });
      setInviteCode('');
      setMessage(data.message || 'You joined the study room.');
      await loadRooms();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not join with this invite code.');
    } finally {
      setWorking(false);
    }
  }

  async function removeRoom(room) {
    if (!window.confirm(`Permanently delete “${room.title}”? This removes the room record and its LiveKit session.`)) return;
    setWorking(true);
    setError('');
    try {
      await api.delete(`/platform/study-rooms/${room._id}`);
      setRooms(current => current.filter(item => item._id !== room._id));
      setMessage('Study room deleted.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete this study room.');
    } finally {
      setWorking(false);
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('Invite code copied.');
    } catch {
      setError('Could not copy the invite code. Select and copy it manually.');
    }
  }

  const isAdmin = profile.role === 'admin';

  return <div className="study-rooms-workspace">
    <section className="study-rooms-hero"><div><span>STUDENT COMMUNITY</span><h2>Study rooms</h2><p>Keep a room ready for group study. The room record stays here when everyone leaves.</p></div><span className="study-rooms-hero-mark"><Users size={24}/></span></section>
    {(error || message) && <p className={error ? 'study-rooms-feedback is-error' : 'study-rooms-feedback'} role="status">{error || message}</p>}

    <div className="study-rooms-layout">
      <section className="study-room-create-card">
        <div className="study-room-section-heading"><span><Plus size={17}/></span><div><h3>Create a study room</h3><p>Your room remains available until you or an administrator deletes it.</p></div></div>
        <form onSubmit={createRoom}>
          <label>Room name<input required minLength={3} maxLength={100} value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Evening algebra group"/></label>
          <label>Description <span>Optional</span><textarea rows={3} maxLength={1000} value={description} onChange={event => setDescription(event.target.value)} placeholder="What will the group work on?"/></label>
          <label>Access<select value={privacy} onChange={event => setPrivacy(event.target.value)}><option value="private">Private · invite code</option><option value="course">Course · enrolled students</option></select></label>
          <label>Course <span>{privacy === 'course' ? 'Required' : 'Optional'}</span><select value={courseId} required={privacy === 'course'} onChange={event => setCourseId(event.target.value)}><option value="">{privacy === 'course' ? 'Choose a course' : 'No course association'}</option>{courses.map(course => <option key={course._id} value={course._id}>{course.title}</option>)}</select></label>
          <button className="button button-dark" disabled={working}><Plus size={15}/> Create permanent room</button>
        </form>
        <form className="study-room-join-form" onSubmit={joinWithCode}><label>Have an invite code?<input value={inviteCode} onChange={event => setInviteCode(event.target.value.toUpperCase())} placeholder="Enter room code" maxLength={20}/></label><button className="button button-light" disabled={working || !inviteCode.trim()}><DoorOpen size={15}/> Join</button></form>
      </section>

      <section className="study-room-list-section"><div className="study-room-list-heading"><div><span>READY WHEN YOU ARE</span><h3>Your study rooms</h3></div><b>{rooms.length}</b></div>
        {rooms.length ? <div className="study-room-grid">{rooms.map(room => {
          const creatorId = room.creator?._id || room.creator;
          const isCreator = String(creatorId) === String(profile.id || profile._id);
          const canDelete = isCreator || isAdmin;
          return <article className="study-room-card" key={room._id}>
            <div className="study-room-card-top"><span className={room.privacy === 'course' ? 'study-room-access course' : 'study-room-access'}>{room.privacy === 'course' ? <BookOpen size={13}/> : <LockKeyhole size={13}/>} {room.privacy === 'course' ? 'Course room' : 'Private'}</span><span className={`study-room-availability${room.activeParticipants ? ' has-active' : ''}`}><i/> {room.activeParticipants ? `${room.activeParticipants} active` : 'Available'}</span></div>
            <h4>{room.title}</h4>
            {room.description && <p>{room.description}</p>}
            <small className="study-room-course">{room.course?.title || 'Independent study'} · Created by {isCreator ? 'you' : room.creator?.name || 'a learner'}</small>
            <div className="study-room-card-actions"><button className="button button-dark" onClick={async () => { try { const { data } = await api.post(`/platform/study-rooms/${room._id}/token`); onJoin(data); } catch (requestError) { setError(requestError.response?.data?.message || 'Could not join the study room.'); } }}><DoorOpen size={15}/> Enter room <ArrowRight size={14}/></button>
              {room.inviteCode && <button className="study-room-copy" onClick={() => copyCode(room.inviteCode)}><Copy size={14}/><span>{room.inviteCode}</span></button>}
              {canDelete && <button className="study-room-delete" disabled={working} onClick={() => removeRoom(room)} aria-label={`Delete ${room.title}`}><Trash2 size={15}/></button>}
            </div>
            <small className="study-room-activity">Last activity {room.lastActivityAt ? new Date(room.lastActivityAt).toLocaleString() : 'Not yet active'}</small>
          </article>;
        })}</div> : <div className="study-room-empty"><Users size={22}/><b>No rooms yet</b><span>Create one or join with an invite code.</span></div>}
      </section>
    </div>
  </div>;
}
