import { useState } from 'react';
import { api } from './services/api';

export function AdminPaymentAccounts({ accounts = [], refresh }) {
  const [form, setForm] = useState({ label: '', method: 'bank-transfer', accountName: '', accountNumber: '', instructions: '' });
  const [notice, setNotice] = useState('');
  return <section className="dash-panel form-panel"><h2>Payment methods and accounts</h2><p>Add the actual receiving account details. Students will see active accounts during checkout and attach a receipt to their request.</p>
    <form onSubmit={e => { e.preventDefault(); api.post('/platform/admin/payment-accounts', form).then(({ data }) => { setNotice(data.message || 'Payment account added.'); setForm({ ...form, label: '', accountName: '', accountNumber: '', instructions: '' }); refresh(); }).catch(err => setNotice(err.response?.data?.message || 'Could not add account.')); }}>
      <div className="form-split"><label>Display name<input required value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="Commercial Bank · Dalo Academy" /></label><label>Payment method<select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}><option value="bank-transfer">Bank transfer</option><option value="telebirr">Telebirr</option><option value="chapa">Chapa</option><option value="stripe">Card / Stripe</option><option value="paypal">PayPal</option></select></label></div>
      <div className="form-split"><label>Account holder<input required value={form.accountName} onChange={e => setForm({ ...form, accountName: e.target.value })} /></label><label>Account number or identifier<input required value={form.accountNumber} onChange={e => setForm({ ...form, accountNumber: e.target.value })} /></label></div>
      <label>Payment instructions<textarea value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} placeholder="Add transfer reference or steps for the learner" /></label><button className="button button-dark">Add payment account</button>
    </form>{notice && <p role="status">{notice}</p>}
    {accounts.map(account => <div className="review-row payment-account-row" key={account._id}><div><b>{account.label} · {account.method}</b><small>{account.accountName} · {account.accountNumber}</small><p>{account.instructions}</p></div><button className="reject-btn" onClick={() => { if (window.confirm(`Remove ${account.label} from student checkout?`)) api.delete(`/platform/admin/payment-accounts/${account._id}`).then(refresh).catch(e => setNotice(e.response?.data?.message || 'Could not remove account.')); }}>Remove account</button></div>)}
  </section>;
}

export function StudentPaymentRequests({ payments = [], refresh }) {
  const [notice, setNotice] = useState('');
  const [receiptPreview, setReceiptPreview] = useState('');
  return <div className="dash-panel"><h2>Your payment requests</h2><p>Transfer to the account shown in your course request, then upload a clear image of your receipt.</p>
    {payments.map(payment => <article className="payment-request" key={payment._id}><b>{payment.course?.title} · {payment.amount} {payment.currency}</b><small>{payment.method.replace('-', ' ')} · <span className={`payment-status payment-${payment.status}`}>{payment.status}</span> · Reference: {payment.reference}</small><p>Pay to: {payment.accountLabel || 'Selected account'} · {payment.accountName} · {payment.accountNumber}</p>{payment.proofUrl && <small>Receipt uploaded and awaiting review</small>}{payment.status === 'pending' && <form onSubmit={e => { e.preventDefault(); const fd = new FormData(e.currentTarget); api.post(`/platform/payments/${payment._id}/proof`, fd).then(({ data }) => { setNotice(data.message); refresh(); }).catch(err => setNotice(err.response?.data?.message || 'Receipt upload failed.')); }}><label>Receipt image (JPG, PNG or WebP, up to 8 MB)<input type="file" name="receipt" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => setReceiptPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')} required /></label>{receiptPreview && <img src={receiptPreview} alt="Selected receipt preview" style={{ display: 'block', maxWidth: 220, maxHeight: 160, objectFit: 'contain', borderRadius: 8, margin: '8px 0' }} />}<button className="button button-light">Upload receipt screenshot</button></form>}</article>)}
    {!payments.length && <p>No payment requests yet.</p>}{notice && <p className="assessment-notice" role="status">{notice}</p>}
  </div>;
}
