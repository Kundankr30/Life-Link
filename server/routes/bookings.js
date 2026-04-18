const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Hospital = require('../models/Hospital');

// @route   POST api/bookings
// @desc    Book a bed
router.post('/', async (req, res) => {
  const { userId, hospitalId, bedType, patientName, patientAge, patientPhone } = req.body;
  try {
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) return res.status(404).json({ msg: 'Hospital not found' });

    if (hospital.beds[bedType].available <= 0) {
      return res.status(400).json({ msg: 'No beds available in this category' });
    }

    // Use atomic update to prevent race conditions and ensure sync
    const updatedHospital = await Hospital.findByIdAndUpdate(
      hospitalId,
      { $inc: { [`beds.${bedType}.available`]: -1 } },
      { new: true }
    );

    const newBooking = new Booking({
      user: userId,
      hospital: hospitalId,
      bedType,
      patientName,
      patientAge,
      patientPhone
    });

    let booking = await newBooking.save();
    
    // Return populated booking for immediate UI update if needed
    booking = await Booking.findById(booking._id).populate('user', ['name', 'phone', 'bloodGroup', 'disease']);

    res.json({ booking, hospital: updatedHospital });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/bookings/:id
// @desc    Cancel/Delete a booking and increment bed count
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ msg: 'Booking not found' });

    // Increment available beds back
    await Hospital.findByIdAndUpdate(
      booking.hospital,
      { $inc: { [`beds.${booking.bedType}.available`]: 1 } }
    );

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Booking cancelled and bed released' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/bookings/hospital/:hospitalId
// @desc    Get all bookings for a hospital (Admin only logic should be here)
router.get('/hospital/:hospitalId', async (req, res) => {
  try {
    const bookings = await Booking.find({ hospital: req.params.hospitalId })
      .populate('user', ['name', 'phone', 'bloodGroup', 'disease'])
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   GET api/bookings/user/:userId
// @desc    Get all bookings for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.userId })
      .populate('hospital', ['name', 'address', 'phone'])
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
