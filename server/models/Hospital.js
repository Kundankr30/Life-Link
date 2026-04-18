const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema({
  hospitalId: { type: String, required: true, unique: true }, // Unique ID like HOSP001
  name: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, default: 'Bhubaneswar' },
  beds: {
    general: {
      total: { type: Number, default: 0 },
      available: { type: Number, default: 0 }
    },
    icu: {
      total: { type: Number, default: 0 },
      available: { type: Number, default: 0 }
    },
    ventilator: { type: Number, default: 0 }
  },
  phone: { type: String },
  type: { type: String, enum: ['Government', 'Private'], default: 'Private' },
  location: {
    lat: Number,
    lng: Number
  },
  bloodBank: {
    'A+': { type: Number, default: 0 },
    'A-': { type: Number, default: 0 },
    'B+': { type: Number, default: 0 },
    'B-': { type: Number, default: 0 },
    'O+': { type: Number, default: 0 },
    'O-': { type: Number, default: 0 },
    'AB+': { type: Number, default: 0 },
    'AB-': { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Hospital', HospitalSchema);
