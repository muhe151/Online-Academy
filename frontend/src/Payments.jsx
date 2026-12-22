import { useState } from 'react';
import { api } from './services/api';

const receiptTypes = 'image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf';
const receiptLimit = 8 * 1024 * 1024;
const receiptExtensions = new Set(['jpg', 'jpeg', 'png', 'webp', 'pdf']);
const receiptMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

function validateReceipt(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!receiptExtensions.has(extension) || !receiptMimes.has(file.type)) return 'Choose a JPG, PNG, WebP, or PDF receipt.';
  if (file.size > receiptLimit) return 'This file is too large. Choose a receipt no larger than 8 MB.';
  return '';
}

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
  const [selected, setSelected] = useState({});
  const [uploading, setUploading] = useState({});
  const [progress, setProgress] = useState({});
  const chooseFile = (paymentId, file) => {
    setNotice('');
    const previous = selected[paymentId];
    if (previous?.preview) URL.revokeObjectURL(previous.preview);
    if (!file) { setSelected(current => ({ ...current, [paymentId]: null })); return; }
    const error = validateReceipt(file);
    if (error) { setSelected(current => ({ ...current, [paymentId]: null })); setNotice(error); return; }
    setSelected(current => ({ ...current, [paymentId]: { file, preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '' } }));
  };

  const uploadReceipt = async (event, paymentId) => {
    event.preventDefault();
    const file = selected[paymentId]?.file;
    if (!file) { setNotice('Choose a receipt file first.'); return; }
    const form = new FormData(); form.append('receipt', file);
    setUploading(current => ({ ...current, [paymentId]: true }));
    try {
      const { data } = await api.post(`/platform/payments/${paymentId}/proof`, form, { onUploadProgress: event => setProgress(current => ({ ...current, [paymentId]: Math.round((event.loaded * 100) / (event.total || event.loaded)) })) });
      setNotice(data.message || 'Receipt uploaded for review.');
      chooseFile(paymentId, null);
      await refresh();
    } catch (error) { setNotice(error.response?.data?.message || 'Receipt upload failed. Please try again.'); }
    finally { setUploading(current => ({ ...current, [paymentId]: false })); }
  };

  return <div className="dash-panel"><h2>Your payment requests</h2><p>Transfer to the account shown in your course request, then upload your receipt image or PDF. Receipts stay pending until an administrator reviews them.</p>
    {payments.map(payment => {
      const item = selected[payment._id];
      const status = payment.status === 'paid' ? 'Approved' : payment.status === 'failed' ? 'Rejected' : payment.proofUrl ? 'Pending verification' : 'Awaiting payment';
      return <article className="payment-request" key={payment._id}><b>{payment.course?.title} · {payment.amount} {payment.currency}</b><small>{payment.method.replace('-', ' ')} · <span className={`payment-status payment-${payment.status}`}>{status}</span> · Reference: {payment.reference}</small><p>Pay to: {payment.accountLabel || 'Selected account'} · {payment.accountName} · {payment.accountNumber}</p>
        {payment.proofUrl && <small className="receipt-submitted">Receipt submitted for administrator review.</small>}
        {payment.status === 'pending' && <form className="receipt-upload" onSubmit={event => uploadReceipt(event, payment._id)}>
          <label htmlFor={`receipt-${payment._id}`}>{payment.proofUrl ? 'Replace receipt' : 'Upload payment receipt'}<span>Choose an existing image or PDF from your phone or computer · JPG, PNG, WebP, PDF · up to 8 MB</span></label>
          <input id={`receipt-${payment._id}`} type="file" name="receipt" accept={receiptTypes} onChange={event => chooseFile(payment._id, event.target.files?.[0])} />
          {item && <div className="receipt-selection">{item.preview ? <img src={item.preview} alt="Selected payment receipt preview" /> : <span className="receipt-pdf">PDF selected</span>}<span className="receipt-filename">{item.file.name}</span><button type="button" className="button button-light" disabled={uploading[payment._id]} onClick={() => { chooseFile(payment._id, null); const input = document.getElementById(`receipt-${payment._id}`); if (input) input.value = ''; }}>Remove file</button></div>}
          {uploading[payment._id] && <progress className="receipt-progress" value={progress[payment._id] || 0} max="100" aria-label={`Upload progress ${progress[payment._id] || 0}%`} />}
          <button className="button button-light" disabled={!item || uploading[payment._id]}>{uploading[payment._id] ? `Uploading ${progress[payment._id] || 0}%` : payment.proofUrl ? 'Submit replacement receipt' : 'Submit receipt'}</button>
        </form>}
      </article>;
    })}
    {!payments.length && <p>No payment requests yet.</p>}{notice && <p className="assessment-notice" role="status">{notice}</p>}
  </div>;
}
