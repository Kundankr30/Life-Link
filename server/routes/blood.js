const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const BloodAppointment = require('../models/BloodAppointment');

// Search for donors and blood banks
router.get('/search', async (req, res) => {
  try {
    const { bloodGroup, address } = req.query;
    
    // 1. Search for Individual Donors
    let donorQuery = { isDonor: true };
    if (bloodGroup) donorQuery.bloodGroup = bloodGroup;
    if (address) donorQuery.address = { $regex: address, $options: 'i' };
    
    const donors = await User.find(donorQuery).select('name phone bloodGroup address sex');

    // 2. Search for Hospital Blood Banks
    let hospitalQuery = {};
    if (address) {
      hospitalQuery.$or = [
        { address: { $regex: address, $options: 'i' } },
        { city: { $regex: address, $options: 'i' } }
      ];
    }
    
    // If bloodGroup is provided, only return hospitals where that group has inventory > 0
    if (bloodGroup) {
      hospitalQuery[`bloodBank.${bloodGroup}`] = { $gt: 0 };
    }

    const hospitals = await Hospital.find(hospitalQuery).select('name address phone bloodBank');

    res.json({ donors, hospitals });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/blood/appointment
// @desc    Book a blood donation appointment
router.post('/appointment', async (req, res) => {
  try {
    const { userId, hospitalId, donorName, donorPhone, bloodGroup, appointmentDate, timeSlot } = req.body;
    
    const newAppointment = new BloodAppointment({
      user: userId,
      hospital: hospitalId,
      donorName,
      donorPhone,
      bloodGroup,
      appointmentDate,
      timeSlot
    });

    const appointment = await newAppointment.save();
    res.json(appointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/blood/appointment/:id
// @desc    Cancel a blood donation appointment
router.delete('/appointment/:id', async (req, res) => {
  try {
    await BloodAppointment.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Appointment cancelled' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/blood/appointments/hospital/:hospitalId
// @desc    Get all donation appointments for a hospital
router.get('/appointments/hospital/:hospitalId', async (req, res) => {
  try {
    const appointments = await BloodAppointment.find({ hospital: req.params.hospitalId })
      .populate('user', ['name', 'phone'])
      .sort({ appointmentDate: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   GET api/blood/appointments/user/:userId
// @desc    Get all donation appointments for a user
router.get('/appointments/user/:userId', async (req, res) => {
  try {
    const appointments = await BloodAppointment.find({ user: req.params.userId })
      .populate('hospital', ['name', 'address', 'phone'])
      .sort({ appointmentDate: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Old route for backward compatibility (optional)
router.get('/donors', async (req, res) => {
  try {
    const { bloodGroup, address } = req.query;
    let query = { isDonor: true };
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (address) query.address = { $regex: address, $options: 'i' };
    const donors = await User.find(query).select('name phone bloodGroup address sex');
    res.json(donors);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
