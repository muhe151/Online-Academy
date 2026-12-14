import { useEffect, useState } from 'react';
import { ArrowRight, FileBadge, FileText, GraduationCap } from 'lucide-react';
import { api } from './services/api';

const emptyForm = {
  phone: '', city: '', specialization: '', subjects: '', experienceYears: '',
  highestEducation: '', languages: '', bio: '', motivation: '', availability: '', portfolioUrl: '',
};

export default function TeacherApplication({ profile, act, busy, onOpenWorkspace }) {
  const [form, setForm] = useState(emptyForm);
  const [submittedMessage, setSubmittedMessage] = useState('');
  useEffect(() => {
    const details = profile?.teacherApplicationDetails;
    if (details) setForm(current => Object.fromEntries(Object.keys(current).map(key => [key, details[key] ?? current[key]])));
  }, [profile]);

  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const status = profile.teacherApplication || 'none';
  const details = profile.teacherApplicationDetails || {};
  const approved = status === 'approved';
  const pending = status === 'pending';

  return <div className="teacher-application-workspace">
    <section className="dash-panel teacher-application-intro">
      <span className="teacher-application-icon"><GraduationCap size={24}/></span>
      <div><span className="overview-kicker">SHARE WHAT YOU KNOW</span><h2>Apply to teach at Dalo</h2><p>Tell us about your experience and teaching strengths. An academy administrator will review your application and documents.</p></div>
      <span className="application-step">APPLICATION · 01</span>
    </section>

    {submittedMessage && !pending && <div className="teacher-application-status approved" role="status"><b>Application submitted</b><span>{submittedMessage}</span></div>}
    {pending && <div className="teacher-application-status pending"><b>Application under review</b><span>Your application and supporting documents have been sent to the academy team. You can’t edit it while it is being reviewed.</span></div>}
    {(pending || approved) && <section className="dash-panel applicant-submitted-summary"><span className="overview-kicker">YOUR SUBMISSION</span><h3>Submitted application details</h3><div className="applicant-summary-grid">{[['Specialization',details.specialization],['Subjects',details.subjects],['Experience',`${details.experienceYears ?? 0} years`],['Education',details.highestEducation],['Languages',details.languages],['Location and phone',[details.city,profile.country,details.phone].filter(Boolean).join(' · ')],['Availability',details.availability],['Portfolio',details.portfolioUrl]].filter(([,value])=>value).map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div><p><b>Teaching profile:</b> {details.bio || 'Details were submitted for review.'}</p><p><b>CV:</b> {details.cv?.originalName || 'Uploaded'} <span>·</span> <b>Certificates:</b> {details.certificates?.length ? details.certificates.map(file=>file.originalName).join(', ') : 'None attached'}</p></section>}
    {approved && <div className="teacher-application-status approved"><div><b>Your teacher application is approved</b><span>{profile.role === 'teacher' ? 'Your teacher workspace is ready. Open it to create your first course.' : 'Your approval is recorded. Refresh your account access to open the teacher workspace.'}</span></div><button className="button button-dark" type="button" onClick={onOpenWorkspace}>Open teacher workspace <ArrowRight size={15}/></button></div>}
    {status === 'rejected' && <div className="teacher-application-status rejected"><b>Updates needed before approval</b><span>Your previous application was not approved. Review your details and documents, then submit an updated application.</span></div>}

    {!pending && !approved && <form className="dash-panel teacher-application-form" onSubmit={event => {
      event.preventDefault();
      const payload = new FormData(event.currentTarget);
      act(async () => {
        const { data } = await api.post('/platform/teachers/apply', payload);
        setSubmittedMessage(data.message || 'Your application was sent for review.');
        return data.message;
      });
    }}>
      <section className="application-form-section">
        <div className="application-section-heading"><span>01</span><div><h3>Contact details</h3><p>Use contact information where the academy can reach you.</p></div></div>
        <div className="application-field-grid">
          <label>Full name<input value={profile.name || ''} readOnly/></label>
          <label>Account email<input type="email" value={profile.email || ''} readOnly/></label>
          <label>Country<input value={profile.country || ''} readOnly/></label>
          <label>Account language<input value={profile.language || ''} readOnly/></label>
          <label>Phone number<input name="phone" type="tel" required minLength="7" maxLength="30" placeholder="+251 9XX XXX XXX" value={form.phone} onChange={update}/></label>
          <label>City or town<input name="city" required minLength="2" maxLength="100" placeholder="Addis Ababa" value={form.city} onChange={update}/></label>
        </div>
      </section>

      <section className="application-form-section">
        <div className="application-section-heading"><span>02</span><div><h3>Teaching profile</h3><p>Help us understand what you teach and who you can support.</p></div></div>
        <div className="application-field-grid">
          <label>Teaching specialization<input name="specialization" required minLength="3" maxLength="120" placeholder="e.g. Web development, English language" value={form.specialization} onChange={update}/></label>
          <label>Years of teaching experience<input name="experienceYears" type="number" min="0" max="60" step="1" required value={form.experienceYears} onChange={update}/></label>
          <label className="application-field-wide">Subjects or skills you can teach<input name="subjects" required minLength="3" maxLength="500" placeholder="Separate subjects with commas" value={form.subjects} onChange={update}/></label>
          <label>Highest education or relevant qualification<input name="highestEducation" required minLength="2" maxLength="160" placeholder="Degree, diploma, certification, or equivalent" value={form.highestEducation} onChange={update}/></label>
          <label>Languages you can teach in<input name="languages" required minLength="2" maxLength="200" placeholder="English, Afaan Oromo, Amharic..." value={form.languages} onChange={update}/></label>
          <label className="application-field-wide">Teaching experience and learner support<textarea name="bio" required minLength="40" maxLength="2000" rows="5" placeholder="Describe your experience, teaching approach, and how you help learners succeed." value={form.bio} onChange={update}/><small>40–2,000 characters</small></label>
          <label className="application-field-wide">Why would you like to teach with Dalo?<textarea name="motivation" required minLength="30" maxLength="2000" rows="4" placeholder="Tell us what you hope to contribute to the academy." value={form.motivation} onChange={update}/><small>30–2,000 characters</small></label>
          <label>Teaching availability<input name="availability" required minLength="2" maxLength="160" placeholder="e.g. Weekday evenings, flexible" value={form.availability} onChange={update}/></label>
          <label>Portfolio or professional profile (optional)<input name="portfolioUrl" type="url" placeholder="https://..." value={form.portfolioUrl} onChange={update}/></label>
        </div>
      </section>

      <section className="application-form-section">
        <div className="application-section-heading"><span>03</span><div><h3>Supporting documents</h3><p>Upload a current CV and any relevant teaching or subject certificates.</p></div></div>
        <div className="application-upload-grid">
          <label className="application-upload-card"><span className="upload-card-icon"><FileText size={20}/></span><span><b>CV or résumé <i>Required</i></b><small>PDF, DOC, or DOCX · up to 10 MB</small></span><input type="file" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required/></label>
          <label className="application-upload-card"><span className="upload-card-icon"><FileBadge size={20}/></span><span><b>Certificates and credentials <i>Optional</i></b><small>PDF, DOC, DOCX, JPG, PNG, or WebP · up to 5 files</small></span><input type="file" name="certificates" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png,image/webp" multiple/></label>
        </div>
        <p className="application-privacy-note">Your documents are private and available only to authorized academy administrators reviewing applications.</p>
      </section>

      <footer className="application-submit-row"><span>Check your details before sending. You can update and reapply if changes are requested.</span><button className="button button-dark" disabled={busy}>{busy ? 'Submitting application…' : 'Submit for review'} <ArrowRight size={16}/></button></footer>
    </form>}
  </div>;
}
