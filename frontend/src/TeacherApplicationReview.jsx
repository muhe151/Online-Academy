import { Check, Download, FileBadge, FileText, X } from 'lucide-react';

function DocumentButton({ user, document, label, onOpen, icon: Icon }) {
  if (!document) return null;
  return <button className="application-document-button" type="button" onClick={() => onOpen(user, document)}><Icon size={15}/><span>{label}<small>{document.originalName}</small></span><Download size={14}/></button>;
}

export default function TeacherApplicationReview({ applications = [], onApprove, onReject, onDocument }) {
  return <section className="dash-panel teacher-review-panel">
    <div className="teacher-review-heading"><div><span className="overview-kicker">REVIEW QUEUE</span><h2>Teacher applications</h2><p>Review applicants’ experience and documents before approving access to the teacher workspace.</p></div><span className="teacher-review-count">{applications.length} pending</span></div>
    {applications.map(user => {
      const details = user.teacherApplicationDetails || {};
      return <article className="teacher-review-card" key={user._id}>
        <header className="teacher-review-card-head"><span className="teacher-review-avatar">{user.name?.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><b>{user.name}</b><small>{user.email} · Applied {new Date(details.submittedAt || user.createdAt).toLocaleDateString()}</small></span><span className="teacher-review-state">Pending review</span></header>
        <div className="teacher-review-details"><div><small>Specialization</small><b>{details.specialization || 'Not provided'}</b></div><div><small>Subjects</small><b>{details.subjects || 'Not provided'}</b></div><div><small>Experience</small><b>{Number(details.experienceYears || 0)} years</b></div><div><small>Education</small><b>{details.highestEducation || 'Not provided'}</b></div><div><small>Languages</small><b>{details.languages || 'Not provided'}</b></div><div><small>Location and contact</small><b>{[details.city, user.country, details.phone].filter(Boolean).join(' · ') || 'Not provided'}</b></div><div className="teacher-review-wide"><small>Teaching profile</small><p>{details.bio || user.qualifications || 'No profile was supplied.'}</p></div><div className="teacher-review-wide"><small>Why Dalo</small><p>{details.motivation || 'Not provided'}</p></div><div><small>Availability</small><b>{details.availability || 'Not provided'}</b></div>{details.portfolioUrl && <div><small>Portfolio</small><a href={details.portfolioUrl} target="_blank" rel="noreferrer">Open profile</a></div>}</div>
        <div className="teacher-review-documents"><DocumentButton user={user} document={details.cv} label="CV / résumé" onOpen={onDocument} icon={FileText}/>{(details.certificates || []).map((document, index) => <DocumentButton key={document.id} user={user} document={document} label={`Certificate ${index + 1}`} onOpen={onDocument} icon={FileBadge}/>)}</div>
        <footer className="teacher-review-actions"><button className="reject-btn" type="button" onClick={() => onReject(user)}><X size={15}/> Reject</button><button className="approve-btn" type="button" onClick={() => onApprove(user)}><Check size={15}/> Approve teacher</button></footer>
      </article>;
    })}
    {!applications.length && <div className="overview-empty">No teacher applications are waiting for review.</div>}
  </section>;
}
