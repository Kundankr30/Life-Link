const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'admin'], default: 'patient' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }, // For Admin
  disease: { type: String, default: '' },
  address: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  sex: { type: String, enum: ['', 'Male', 'Female', 'Other'], default: '' },
  dob: { type: Date },
  isDonor: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
