const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Hospital = require('../models/Hospital');
const User = require('../models/User');

// @route   GET api/hospitals
// @desc    Get all hospitals in a city
router.get('/', async (req, res) => {
  const { city, search } = req.query;
  try {
    let query = city ? { city: { $regex: city, $options: 'i' } } : {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    const hospitals = await Hospital.find(query);
    res.json(hospitals);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   GET api/hospitals/:id
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    res.json(hospital);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   POST api/hospitals
// @desc    Create a new hospital
router.post('/', async (req, res) => {
  try {
    const newHospital = new Hospital(req.body);
    const hospital = await newHospital.save();
    res.json(hospital);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/hospitals/:id/beds
// @desc    Update bed counts
router.put('/:id/beds', async (req, res) => {
  try {
    const { beds } = req.body;
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      { $set: { beds: beds } },
      { new: true }
    );
    res.json(hospital);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/hospitals/:id/bloodbank
// @desc    Update blood bank inventory
router.put('/:id/bloodbank', async (req, res) => {
  try {
    const { bloodBank } = req.body;
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      { $set: { bloodBank: bloodBank } },
      { new: true }
    );
    res.json(hospital);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/hospitals/:id
// @desc    Update full hospital details
router.put('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(hospital);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   POST api/hospitals/seed
// @desc    Safe Sync: Update hospital structures without deleting live patient bookings
router.post('/seed', async (req, res) => {
  const hospitalsData = [
    { 
      hospitalId: 'AIIMS001',
      name: 'AIIMS Bhubaneswar', 
      address: 'Sijua, Patrapada', 
      city: 'Bhubaneswar',
      beds: {
        general: { total: 400, available: 35 },
        icu: { total: 80, available: 8 },
        ventilator: 20
      },
      bloodBank: { 'A+': 12, 'A-': 4, 'B+': 18, 'B-': 2, 'O+': 25, 'O-': 6, 'AB+': 10, 'AB-': 3 },
      type: 'Government', 
      phone: '0674 247 6789' 
    },
    { 
      hospitalId: 'APOLLO001',
      name: 'Apollo Hospitals', 
      address: 'Samajpur, Unit 15', 
      city: 'Bhubaneswar',
      beds: {
        general: { total: 250, available: 10 },
        icu: { total: 80, available: 2 },
        ventilator: 15
      },
      bloodBank: { 'A+': 8, 'A-': 1, 'B+': 10, 'B-': 0, 'O+': 15, 'O-': 2, 'AB+': 5, 'AB-': 1 },
      type: 'Private', 
      phone: '0674 666 1016' 
    },
    { 
      hospitalId: 'KIMS001',
      name: 'KIMS Hospital', 
      address: 'KIIT University, Patia', 
      city: 'Bhubaneswar',
      beds: {
        general: { total: 1000, available: 75 },
        icu: { total: 150, available: 8 },
        ventilator: 45
      },
      bloodBank: { 'A+': 20, 'A-': 5, 'B+': 25, 'B-': 3, 'O+': 30, 'O-': 8, 'AB+': 12, 'AB-': 4 },
      type: 'Private', 
      phone: '0674 272 5182' 
    },
    { 
      hospitalId: 'SUM001',
      name: 'SUM Hospital', 
      address: 'Kalinganagar, Ghatikia', 
      city: 'Bhubaneswar',
      beds: {
        general: { total: 800, available: 50 },
        icu: { total: 150, available: 10 },
        ventilator: 40
      },
      bloodBank: { 'A+': 15, 'A-': 3, 'B+': 20, 'B-': 2, 'O+': 22, 'O-': 5, 'AB+': 9, 'AB-': 2 },
      type: 'Private', 
      phone: '0674 238 6292' 
    },
    { 
      hospitalId: 'CAPITAL001',
      name: 'Capital Hospital', 
      address: 'Unit-6, Ganga Nagar', 
      city: 'Bhubaneswar',
      beds: {
        general: { total: 500, available: 15 },
        icu: { total: 80, available: 5 },
        ventilator: 10
      },
      bloodBank: { 'A+': 10, 'A-': 2, 'B+': 12, 'B-': 1, 'O+': 18, 'O-': 4, 'AB+': 8, 'AB-': 1 },
      type: 'Government', 
      phone: '0674 239 1983' 
    }
  ];

  try {
    console.log('SAFE SYNC: Updating hospital configurations...');
    
    for (const data of hospitalsData) {
      // Find hospital by ID and update its configuration, or create if it doesn't exist
      await Hospital.findOneAndUpdate(
        { hospitalId: data.hospitalId },
        { $set: data },
        { upsert: true, new: true }
      );
    }

    res.json({ 
      msg: 'Safe Synchronization Complete', 
      detail: 'Hospital settings updated. All live patient bookings and users were preserved.'
    });
  } catch (err) {
    console.error('SAFE SYNC ERROR:', err);
    res.status(500).json({ msg: 'Sync Failed', error: err.message });
  }
});

module.exports = router;
