import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './services/api';
import {
  Mic, MicOff, Video, VideoOff, MonitorUp, PhoneOff, X, UserX,
  VolumeX, Users, ShieldCheck, LoaderCircle, CircleAlert, Link2, Check,
} from 'lucide-react';
import './meeting.css';

const initials = (name = 'Learner') => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

function profileFromParticipant(participant) {
  try { return JSON.parse(participant.metadata || '{}'); } catch { return {}; }
}

function describeJoinError(error, serverUrl) {
  const message = error?.message || '';
  if (/region settings|failed to fetch|certificate|networkerror/i.test(message)) {
    let host = 'the configured LiveKit host';
    try { host = new URL(serverUrl).host; } catch { /* keep the generic host label */ }
    return `The browser could not verify or reach ${host}. In backend/.env, set LIVEKIT_URL to the exact WebSocket Project URL shown in LiveKit Cloud → Project Settings (starts with wss://), then restart the backend.`;
  }
  return message || 'Unable to join. Check the LiveKit server URL and your network connection.';
}

function ensureTile(host, participant) {
  if (!host) return null;
  let tile = [...host.children].find(child => child.dataset.identity === participant.identity);
  if (!tile) {
    tile = document.createElement('div');
    tile.className = 'meeting-tile';
    tile.dataset.identity = participant.identity;
    const media = document.createElement('div');
    media.className = 'meeting-tile-media';
    const avatar = document.createElement('div');
    avatar.className = 'meeting-avatar';
    const audio = document.createElement('div');
    audio.className = 'meeting-audio-indicator';
    audio.setAttribute('aria-hidden', 'true');
    audio.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    tile.append(media, avatar, audio, Object.assign(document.createElement('div'), { className: 'meeting-tile-label' }));
    host.appendChild(tile);
  }
  const name = participant.name || participant.identity;
  const avatar = tile.querySelector('.meeting-avatar');
  const avatarUrl = profileFromParticipant(participant).avatar;
  const microphoneEnabled = participant.isMicrophoneEnabled === true;
  tile.classList.toggle('mic-live', microphoneEnabled);
  tile.classList.toggle('mic-muted', !microphoneEnabled);
  if (avatarUrl && /^https?:\/\//i.test(avatarUrl)) {
    let image = avatar.querySelector('img');
    if (!image) { image = document.createElement('img'); avatar.replaceChildren(image); }
    image.src = avatarUrl;
    image.alt = `${name} profile`;
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => { avatar.textContent = initials(name); };
  } else avatar.textContent = initials(name);
  tile.querySelector('.meeting-tile-label').textContent = name;
  return tile;
}

export default function Meeting({ session, onLeave }) {
  const host = useRef(null);
  const roomRef = useRef(null);
  const [error, setError] = useState('');
  const [people, setPeople] = useState([]);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [working, setWorking] = useState(false);
  const [connection, setConnection] = useState('Connecting');
  const [activeSpeaker, setActiveSpeaker] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);
  const [inviteCopied, setInviteCopied] = useState(false);
  const moderator = session.role === 'admin' || session.role === 'teacher';
  const admin = session.role === 'admin';

  const getRoster = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    const list = [room.localParticipant, ...room.remoteParticipants.values()].map(participant => ({
      identity: participant.identity,
      name: participant.name || participant.identity,
      avatar: profileFromParticipant(participant).avatar || '',
      local: participant === room.localParticipant,
      microphone: participant.isMicrophoneEnabled,
      camera: participant.isCameraEnabled,
    }));
    list.forEach(participant => ensureTile(host.current, participant));
    setPeople(list);
  }, []);

  useEffect(() => {
    let active = true;
    let room;

    const mountTrack = (track, participant) => {
      if (!host.current || track.kind !== 'video') return;
      const tile = ensureTile(host.current, participant);
      const media = tile.querySelector('.meeting-tile-media');
      // Keep the tile label and avatar outside the video surface.
      const video = track.attach();
      video.className = 'meeting-video';
      media.replaceChildren(video);
      tile.classList.add('has-video');
    };

    (async () => {
      try {
        const { Room, RoomEvent } = await import('livekit-client');
        if (!active) return;
        room = new Room({ adaptiveStream: true, dynacast: true });
        roomRef.current = room;
        room.on(RoomEvent.ConnectionStateChanged, state => active && setConnection(state));
        room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
          if (!active) return;
          mountTrack(track, participant);
          getRoster();
        });
        room.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
          track.detach().forEach(element => element.remove());
          if (track.kind === 'video') host.current?.querySelector(`[data-identity="${CSS.escape(participant.identity)}"]`)?.classList.remove('has-video');
          getRoster();
        });
        room.on(RoomEvent.ParticipantConnected, getRoster);
        room.on(RoomEvent.ParticipantDisconnected, participant => {
          const tile = [...(host.current?.children || [])].find(child => child.dataset.identity === participant.identity);
          tile?.remove();
          getRoster();
        });
        room.on(RoomEvent.ParticipantNameChanged, getRoster);
        room.on(RoomEvent.ParticipantMetadataChanged, getRoster);
        room.on(RoomEvent.TrackMuted, (publication, participant) => {
          if (publication.kind === 'video') {
            const tile = ensureTile(host.current, participant);
            publication.track?.detach().forEach(element => element.remove());
            tile?.classList.remove('has-video');
            tile?.querySelector('.meeting-tile-media')?.replaceChildren();
          }
          getRoster();
        });
        room.on(RoomEvent.TrackUnmuted, (publication, participant) => {
          if (publication.kind === 'video' && publication.track) mountTrack(publication.track, participant);
          getRoster();
        });
        room.on(RoomEvent.LocalTrackPublished, (publication, participant) => {
          if (publication.track?.kind === 'video') mountTrack(publication.track, participant);
          getRoster();
        });
        room.on(RoomEvent.LocalTrackUnpublished, (publication, participant) => {
          publication.track?.detach().forEach(element => element.remove());
          if (publication.track?.kind === 'video') host.current?.querySelector(`[data-identity="${CSS.escape(participant.identity)}"]`)?.classList.remove('has-video');
          getRoster();
        });
        room.on(RoomEvent.ActiveSpeakersChanged, speakers => {
          if (!active) return;
          const speaker = speakers[0]?.identity || '';
          setActiveSpeaker(speaker);
          host.current?.querySelectorAll('.meeting-tile').forEach(tile => tile.classList.toggle('speaking', tile.dataset.identity === speaker));
        });

        const socketUrl = new URL(session.url);
        if (socketUrl.protocol === 'https:') socketUrl.protocol = 'wss:';
        else if (socketUrl.protocol === 'http:') socketUrl.protocol = 'ws:';
        if (!['wss:', 'ws:'].includes(socketUrl.protocol)) throw new Error('LiveKit server URL must use wss:// or ws://.');
        await room.connect(socketUrl.toString(), session.token);
        if (!active) return;
        setConnection('Connected');
        getRoster();
        const deviceIssues = [];
        try { await room.localParticipant.setMicrophoneEnabled(true); if (active) setMic(true); }
        catch (deviceError) { if (active) setMic(false); deviceIssues.push(`Microphone unavailable: ${deviceError.message}`); }
        try {
          await room.localParticipant.setCameraEnabled(true);
          if (!active) return;
          setCam(true);
          room.localParticipant.trackPublications.forEach(publication => {
            if (publication.track?.kind === 'video') mountTrack(publication.track, room.localParticipant);
          });
        } catch (deviceError) { if (active) setCam(false); deviceIssues.push(`Camera unavailable: ${deviceError.message}`); }
        if (active) {
          getRoster();
          if (deviceIssues.length) setError(`You joined the classroom. You can still hear and participate; turn on an available device any time. ${deviceIssues.join(' ')}`);
        }
      } catch (joinError) {
        if (active) {
          setConnection('Connection failed');
          setError(describeJoinError(joinError, session.url));
        }
      }
    })();

    return () => {
      active = false;
      room?.disconnect();
      roomRef.current = null;
    };
  }, [session, getRoster]);

  async function moderate(identity, action) {
    setWorking(true);
    setError('');
    try {
      await api.post(`/platform/classrooms/${session.classroomId}/participants/${encodeURIComponent(identity)}/${action}`);
      getRoster();
    } catch (moderationError) {
      setError(moderationError.response?.data?.message || 'The moderation action could not be completed.');
    } finally {
      setWorking(false);
    }
  }

  async function muteAll() {
    setWorking(true);
    setError('');
    try {
      await api.post(`/platform/classrooms/${session.classroomId}/participants/mute-all`);
      getRoster();
    } catch (moderationError) {
      setError(moderationError.response?.data?.message || 'Could not mute the classroom.');
    } finally {
      setWorking(false);
    }
  }

  async function copyInviteLink() {
    const link = new URL('/dashboard', window.location.origin);
    link.searchParams.set('classroomId', session.classroomId);
    try {
      await navigator.clipboard.writeText(link.toString());
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 2500);
    } catch {
      setError('Could not copy the invite link. Check browser clipboard permissions and try again.');
    }
  }

  async function toggleMic() {
    try { const next = !mic; await roomRef.current?.localParticipant.setMicrophoneEnabled(next); setMic(next); getRoster(); }
    catch (toggleError) { setError(toggleError.message || 'Could not change microphone settings.'); }
  }

  async function toggleCamera() {
    try {
      const next = !cam;
      await roomRef.current?.localParticipant.setCameraEnabled(next);
      setCam(next);
      if (!next) {
        const tile = host.current?.querySelector(`[data-identity="${CSS.escape(session.identity)}"]`);
        tile?.classList.remove('has-video');
        tile?.querySelector('.meeting-tile-media')?.replaceChildren();
      }
    } catch (toggleError) { setError(toggleError.message || 'Could not change camera settings.'); }
  }

  async function toggleScreenShare() {
    try { const next = !sharing; await roomRef.current?.localParticipant.setScreenShareEnabled(next); setSharing(next); }
    catch (shareError) { setError(shareError.message || 'Screen sharing could not start.'); }
  }

  async function finish() {
    if (moderator) {
      setWorking(true);
      try { await api.post(`/platform/classrooms/${session.classroomId}/end`); }
      catch (endError) { setError(endError.response?.data?.message || 'Could not end the classroom.'); setWorking(false); return; }
    }
    roomRef.current?.disconnect();
    onLeave();
  }

  return (
    <div className="meeting-overlay">
      <section className="meeting-window" aria-label="Live classroom">
        <header className="meeting-topbar">
          <div className="meeting-brand"><span className="meeting-brand-mark">D</span><div><b>Live classroom</b><small>{session.room || 'Course session'}</small></div></div>
          <div className={`meeting-status ${connection.toLowerCase() === 'connected' ? 'is-live' : ''}`}><span />{connection}</div>
          <button className="meeting-invite" onClick={copyInviteLink} title="Copy classroom invite link">{inviteCopied ? <Check size={16}/> : <Link2 size={16}/>}<span>{inviteCopied ? 'Link copied' : 'Share link'}</span></button>
          <button className="meeting-close" onClick={onLeave} aria-label="Close classroom"><X size={20}/></button>
        </header>

        <div className="meeting-stage-wrap">
          <main className="meeting-stage">
            <div className={`meeting-grid ${people.length > 4 ? 'many-tiles' : ''}`} ref={host}>
              {people.length === 0 && <div className="meeting-welcome"><div className="meeting-orbit"><span>✦</span></div><h2>Getting your classroom ready</h2><p>Connecting your audio and video…</p><LoaderCircle className="meeting-spinner" size={20}/></div>}
            </div>
            <div className="meeting-stage-footer"><span><Users size={15}/>{people.length} {people.length === 1 ? 'person' : 'people'}</span><span className="meeting-encryption"><ShieldCheck size={15}/>Secure classroom</span></div>
          </main>

          {panelOpen && <aside className="meeting-sidebar">
            <div className="meeting-sidebar-head"><div><b>People</b><small>{people.length} in this classroom</small></div><button onClick={() => setPanelOpen(false)} aria-label="Close people panel"><X size={17}/></button></div>
            {moderator && <div className="meeting-host-tools"><span><ShieldCheck size={15}/>Host controls</span><button disabled={working || people.filter(person => !person.local).length === 0} onClick={muteAll}><VolumeX size={14}/>Mute all microphones</button><small>{admin ? 'You can manage everyone in this classroom.' : 'You can manage participants in your assigned class.'}</small></div>}
            <div className="meeting-roster">{people.map(person => <div className={`meeting-person ${activeSpeaker === person.identity ? 'speaking' : ''}`} key={person.identity}>
              <span className="meeting-person-avatar">{person.avatar && /^https?:\/\//i.test(person.avatar) ? <img src={person.avatar} alt="" referrerPolicy="no-referrer"/> : initials(person.name)}</span><span className="meeting-person-name"><b>{person.name}{person.local ? ' (You)' : ''}</b><small>{activeSpeaker === person.identity ? 'Speaking' : person.local ? (moderator ? 'Host' : 'Student') : 'In the classroom'}</small></span>
              <span className="meeting-person-state">{person.microphone === false ? <MicOff size={15}/> : <Mic size={15}/>}</span>
              {moderator && !person.local && <div className="meeting-person-actions"><button disabled={working} onClick={() => moderate(person.identity, 'mute')} title="Mute participant"><VolumeX size={15}/></button><button disabled={working} onClick={() => moderate(person.identity, 'remove')} title="Remove participant"><UserX size={15}/></button></div>}
            </div>)}</div>
            {error && <div className="meeting-error"><CircleAlert size={16}/><span>{error}</span></div>}
            <div className="meeting-sidebar-foot">{moderator ? 'Classroom host tools' : 'Your course classroom'}<small>Calls use secure LiveKit media.</small></div>
          </aside>}
        </div>

        <footer className="meeting-toolbar">
          <div className="meeting-toolbar-context"><b>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b><span>{session.role === 'student' ? 'Classroom session' : admin ? 'Administrator controls' : 'Teacher controls'}</span></div>
          <div className="meeting-toolbar-actions">
            <button className={!mic ? 'is-off' : ''} onClick={toggleMic} title={mic ? 'Turn microphone off' : 'Turn microphone on'}>{mic ? <Mic size={20}/> : <MicOff size={20}/>}<span>{mic ? 'Mute' : 'Unmute'}</span></button>
            <button className={!cam ? 'is-off' : ''} onClick={toggleCamera} title={cam ? 'Turn camera off' : 'Turn camera on'}>{cam ? <Video size={20}/> : <VideoOff size={20}/>}<span>{cam ? 'Stop video' : 'Start video'}</span></button>
            <button className={sharing ? 'is-sharing' : ''} onClick={toggleScreenShare} title={sharing ? 'Stop sharing' : 'Share your screen'}><MonitorUp size={20}/><span>{sharing ? 'Stop share' : 'Present'}</span></button>
            {!panelOpen && <button onClick={() => setPanelOpen(true)} title="Open participants"><Users size={20}/><span>People</span></button>}
            <button className="meeting-hangup" disabled={working} onClick={finish} title={moderator ? 'End classroom for everyone' : 'Leave classroom'}><PhoneOff size={19}/><span>{working ? 'Ending…' : moderator ? 'End class' : 'Leave'}</span></button>
          </div>
          <div className="meeting-toolbar-admin">{moderator && <><ShieldCheck size={16}/>{admin ? 'Admin' : 'Host'}</>}</div>
        </footer>
      </section>
    </div>
  );
}
