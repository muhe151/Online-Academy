import { useEffect, useRef, useState } from 'react';
import { Camera, Check, ImagePlus, ShieldCheck, UserRound } from 'lucide-react';
import { api } from './services/api';
import { apiAssetUrl } from './services/urls';

const imageUrl = apiAssetUrl;

export default function ProfileSettings({ profile, onSaved }) {
  const fileInput = useRef(null);
  const [form, setForm] = useState({ name: '', country: '', language: 'English', interfaceLanguage: 'English', bio: '' });
  const [languages, setLanguages] = useState(['English', 'Afaan Oromo', 'Amharic', 'Arabic']);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({ name: profile.name || '', country: profile.country || '', language: profile.language || 'English', interfaceLanguage: profile.interfaceLanguage || profile.language || 'English', bio: profile.bio || '' });
    setPreview(imageUrl(profile.avatar));
    setImage(null);
    setRemoveAvatar(false);
  }, [profile]);
  useEffect(() => { api.get('/platform/knowledge').then(({ data }) => { const configured = (data.data || []).filter(item => item.type === 'language' && item.published).map(item => item.name); setLanguages([...new Set(['English', 'Afaan Oromo', 'Amharic', 'Arabic', ...configured])]); }).catch(() => {}); }, []);
  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  function chooseImage(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.');
      return;
    }
    setError('');
    setMessage('');
    setImage(file);
    setRemoveAvatar(false);
    setPreview(URL.createObjectURL(file));
  }

  async function removePhoto() {
    setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.delete('/auth/profile/avatar');
      setPreview(''); setImage(null); setRemoveAvatar(false);
      if (fileInput.current) fileInput.current.value = '';
      onSaved(data.user); setMessage(data.message || 'Profile photo removed.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not remove your profile photo. Please try again.');
    } finally { setBusy(false); }
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (image) body.append('avatar', image);
    if (removeAvatar) body.append('removeAvatar', 'true');
    try {
      const { data } = await api.put('/auth/profile', body);
      onSaved(data.user);
      setMessage(data.message || 'Profile updated.');
      setImage(null);
      setRemoveAvatar(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update your profile. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const initials = profile.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'DO';
  return <div className="profile-workspace">
    <section className="profile-hero">
      <div className="profile-hero-mark"><UserRound size={21}/></div>
      <div><span>YOUR ACCOUNT</span><h2>Profile settings</h2><p>Keep your details current so your academy workspace feels like yours.</p></div>
      <span className="profile-role-badge"><ShieldCheck size={15}/>{profile.role}</span>
    </section>
    <form className="profile-form" onSubmit={save}>
      <section className="profile-photo-card">
        <div className="profile-avatar-preview">{preview ? <img src={preview} alt="Profile" onError={() => { setPreview(''); setImage(null); setError('This profile image could not be loaded. Choose another photo and save again.'); }}/>: <span>{initials}</span>}</div>
        <div className="profile-photo-copy"><span className="profile-section-kicker">PROFILE PHOTO</span><h3>Make your profile recognizable</h3><p>Use a JPG, PNG, or WebP image up to 5 MB. Your photo appears in your account.</p>
          <div className="profile-photo-actions"><button type="button" className="profile-upload-button" onClick={() => fileInput.current?.click()}><ImagePlus size={16}/>{preview ? 'Choose another photo' : 'Upload a photo'}</button>{preview && <button type="button" className="profile-remove-button" onClick={removePhoto} disabled={busy}>Remove photo</button>}</div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="profile-file-input" onChange={event => chooseImage(event.target.files?.[0])}/>
        </div>
        <span className="profile-camera-mark"><Camera size={17}/></span>
      </section>
      <section className="profile-details-card"><div className="profile-card-heading"><div><span className="profile-section-kicker">PERSONAL DETAILS</span><h3>Account information</h3></div><span className="profile-readonly-note">Email is managed by your account</span></div>
        <div className="profile-fields"><label>Full name<input required minLength={2} maxLength={100} value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))}/></label><label>Email address<input type="email" value={profile.email || ''} readOnly/><small>Email changes are not available here.</small></label><label>Country<input required minLength={2} maxLength={80} value={form.country} onChange={event => setForm(current => ({ ...current, country: event.target.value }))}/></label><label>Learning language<select value={form.language} onChange={event => setForm(current => ({ ...current, language: event.target.value }))}>{languages.map(language => <option key={language}>{language}</option>)}</select><small>Used for your learning preferences.</small></label><label>Interface language<select value={form.interfaceLanguage} onChange={event => setForm(current => ({ ...current, interfaceLanguage: event.target.value }))}>{languages.map(language => <option key={language}>{language}</option>)}</select><small>Controls the language and writing direction of the interface.</small></label><label className="profile-bio-field">About you <span>Optional · 500 characters</span><textarea rows={4} maxLength={500} value={form.bio} onChange={event => setForm(current => ({ ...current, bio: event.target.value }))} placeholder="A little about your learning or teaching interests"/></label></div>
      </section>
      {(error || message) && <p className={error ? 'profile-feedback profile-feedback-error' : 'profile-feedback'} role="status">{error || <><Check size={15}/>{message}</>}</p>}
      <div className="profile-save-row"><span>Your account role and permissions are managed securely by the academy.</span><button className="profile-save-button" disabled={busy}>{busy ? 'Saving changes…' : 'Save profile changes'} <Check size={16}/></button></div>
    </form>
  </div>;
}
