const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bedType: { type: String, enum: ['general', 'icu', 'ventilator'], required: true },
  patientName: { type: String, required: true },
  patientAge: { type: Number, required: true },
  patientPhone: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Discharged'], default: 'Confirmed' },
  bookingDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
