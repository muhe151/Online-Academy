import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Clock3, Pencil, Trash2, Video, X } from 'lucide-react';
import { api } from './services/api';

const timeZones = ['Africa/Addis_Ababa', 'Africa/Nairobi', 'UTC', 'Europe/London', 'America/New_York'];

function localValue(date, timeZone) {
  if (!date) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(date));
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function inTimeZone(value, timeZone) {
  const [datePart, timePart] = value.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(guess));
    const values = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
    const represented = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
    guess += target - represented;
  }
  return new Date(guess).toISOString();
}

function formattedTime(value, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(value));
}

function ClassroomForm({ courses, act, refresh, editing, onCancel }) {
  const [title, setTitle] = useState(editing?.title || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [courseId, setCourseId] = useState(editing?.course?._id || editing?.course || '');
  const [startsAt, setStartsAt] = useState(editing ? localValue(editing.startsAt, editing.timeZone || 'Africa/Addis_Ababa') : '');
  const [endsAt, setEndsAt] = useState(editing ? localValue(editing.endsAt || new Date(new Date(editing.startsAt).getTime() + 60 * 60 * 1000), editing.timeZone || 'Africa/Addis_Ababa') : '');
  const [timeZone, setTimeZone] = useState(editing?.timeZone || 'Africa/Addis_Ababa');
  const [maxParticipants, setMaxParticipants] = useState(editing?.maxParticipants || 40);

  function submit(event) {
    event.preventDefault();
    act(async () => {
      const payload = {
        title,
        description,
        courseId,
        startsAt: inTimeZone(startsAt, timeZone),
        endsAt: inTimeZone(endsAt, timeZone),
        timeZone,
        maxParticipants: Number(maxParticipants),
      };
      if (editing) await api.patch(`/platform/classrooms/${editing._id}`, payload);
      else await api.post('/platform/classrooms', payload);
      await refresh();
      onCancel();
    });
  }

  return <section className="dash-panel form-panel classroom-editor">
    <div className="classroom-editor-heading"><CalendarDays size={19}/><div><h2>{editing ? 'Edit classroom' : 'Schedule a classroom'}</h2><p>Set a course session. Enrolled learners can join from their dashboard.</p></div></div>
    {!courses.length && <p className="classroom-empty">Add a course before scheduling a classroom.</p>}
    <form onSubmit={submit}>
      <label>Classroom title<input required minLength={3} maxLength={120} value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Algebra revision"/></label>
      <label>Course<select required value={courseId} onChange={event => setCourseId(event.target.value)}><option value="">Choose a course</option>{courses.map(course => <option key={course._id} value={course._id}>{course.title}</option>)}</select></label>
      <label className="classroom-description">Description <span>Optional · up to 2,000 characters</span><textarea rows={3} maxLength={2000} value={description} onChange={event => setDescription(event.target.value)} placeholder="What learners will study in this session"/></label>
      <label>Start date and time<input required type="datetime-local" value={startsAt} onChange={event => setStartsAt(event.target.value)}/></label>
      <label>End date and time<input required type="datetime-local" value={endsAt} onChange={event => setEndsAt(event.target.value)}/></label>
      <label>Time zone<select value={timeZone} onChange={event => setTimeZone(event.target.value)}>{timeZones.map(zone => <option key={zone} value={zone}>{zone.replaceAll('_', ' ')}</option>)}</select></label>
      <label>Maximum participants<input required type="number" min="2" max="500" value={maxParticipants} onChange={event => setMaxParticipants(event.target.value)}/></label>
      <div className="classroom-form-actions"><button className="button button-dark" disabled={!courses.length}>{editing ? 'Save classroom' : 'Schedule classroom'} <CalendarDays size={15}/></button>{editing && <button type="button" className="button button-light" onClick={onCancel}><X size={15}/> Cancel</button>}</div>
    </form>
  </section>;
}

export default function ClassroomsPage({ role, courses = [], classrooms = [], act, refresh, joinClass }) {
  const [editing, setEditing] = useState(null);
  const groups = useMemo(() => [
    ['Live now', classrooms.filter(room => room.status === 'live')],
    ['Upcoming', classrooms.filter(room => room.status === 'scheduled')],
    ['Completed', classrooms.filter(room => ['ended', 'completed'].includes(room.status))],
    ['Cancelled', classrooms.filter(room => room.status === 'cancelled')],
  ], [classrooms]);
  const canManage = role === 'teacher' || role === 'admin';

  function cancelClassroom(room) {
    if (!window.confirm(`Cancel “${room.title}”? Learners will no longer be able to join.`)) return;
    act(async () => {
      await api.patch(`/platform/classrooms/${room._id}`, { status: 'cancelled' });
      await refresh();
    });
  }

  function deleteClassroom(room) {
    if (!window.confirm(`Permanently delete “${room.title}” and its scheduled session?`)) return;
    act(async () => {
      await api.delete(`/platform/classrooms/${room._id}`);
      await refresh();
    });
  }

  return <div className="classrooms-workspace">
    <section className="classrooms-hero"><div><span>LIVE LEARNING</span><h2>Classrooms</h2><p>Join an official course session or review a completed lesson.</p></div><span className="classrooms-hero-mark"><Video size={25}/></span></section>
    {groups.map(([label, rooms]) => <section className="classroom-group" key={label}>
      <div className="classroom-group-heading"><h3>{label}</h3><span>{rooms.length}</span></div>
      {rooms.length ? <div className="classroom-card-grid">{rooms.map(room => {
        const zone = room.timeZone || 'Africa/Addis_Ababa';
        const canEdit = canManage && room.status === 'scheduled';
        return <article className="classroom-card" key={room._id}>
          <div className="classroom-card-top"><span className={`classroom-status status-${room.status}`}>{label}</span><span>{room.course?.title || 'Course session'}</span></div>
          <h4>{room.title}</h4>
          {room.description && <p>{room.description}</p>}
          <div className="classroom-card-meta"><span><Clock3 size={15}/>{formattedTime(room.startsAt, zone)}</span><small>Until {formattedTime(room.endsAt || room.startsAt, zone)}</small><small>{room.teacher?.name || 'Course teacher'} · up to {room.maxParticipants || 40} participants</small></div>
          <div className="classroom-card-actions">
            {['scheduled', 'live'].includes(room.status) && <button className="button button-dark" onClick={() => joinClass(room)}>{room.status === 'live' ? 'Join live class' : 'Join classroom'} <ArrowRight size={15}/></button>}
            {canEdit && <button className="classroom-icon-action" aria-label={`Edit ${room.title}`} onClick={() => setEditing(room)}><Pencil size={15}/> Edit</button>}
            {canEdit && <button className="classroom-icon-action" onClick={() => cancelClassroom(room)}>Cancel</button>}
            {canManage && <button className="classroom-icon-action delete" aria-label={`Delete ${room.title}`} onClick={() => deleteClassroom(room)}><Trash2 size={15}/> Delete</button>}
          </div>
        </article>;
      })}</div> : <p className="classroom-empty">No {label.toLowerCase()} classrooms.</p>}
    </section>)}
    {canManage && <ClassroomForm courses={courses} act={act} refresh={refresh} editing={editing} onCancel={() => setEditing(null)}/>}
  </div>;
}
