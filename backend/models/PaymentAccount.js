import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 100 },
  method: { type: String, enum: ['bank-transfer', 'telebirr', 'chapa', 'stripe', 'paypal'], required: true },
  accountName: { type: String, required: true, trim: true, maxlength: 120 },
  accountNumber: { type: String, required: true, trim: true, maxlength: 120 },
  instructions: { type: String, default: '', maxlength: 1000 },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.model('PaymentAccount', schema);
