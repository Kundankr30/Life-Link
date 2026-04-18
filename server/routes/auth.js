const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Hospital = require('../models/Hospital');

// 1. Signup: Direct Registration
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password, role, disease, address, bloodGroup, sex, dob, isDonor, hospitalName, hospitalId, hospitalLocation } = req.body;
    console.log('Registration Attempt:', { name, phone, role, hospitalId });

    if (role === 'admin') {
      if (!hospitalId || !name || !hospitalName) {
        return res.status(400).json({ msg: 'Please provide Hospital ID, Hospital Name and Admin Name' });
      }
    } else {
      if (!phone || !password || !name) {
        return res.status(400).json({ msg: 'Please provide Name, Phone and Password' });
      }
    }

    const identifier = role === 'admin' ? hospitalId : phone;

    let userExists = await User.findOne({ phone: identifier });
    if (userExists) return res.status(400).json({ msg: 'This ID/Phone is already registered' });

    if (role === 'admin') {
      let hospitalExists = await Hospital.findOne({ hospitalId });
      if (hospitalExists) return res.status(400).json({ msg: 'Hospital ID already registered in database' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordToHash = role === 'admin' ? hospitalId : password;
    const hashedPassword = await bcrypt.hash(passwordToHash, salt);

    let hId = null;

    // If Admin, create a new hospital entry
    if (role === 'admin') {
      const newHospital = new Hospital({
        hospitalId,
        name: hospitalName,
        address: hospitalLocation || 'Bhubaneswar',
        city: 'Bhubaneswar',
        beds: {
          general: { total: 0, available: 0 },
          icu: { total: 0, available: 0 },
          ventilator: { total: 0, available: 0 }
        }
      });
      const savedHospital = await newHospital.save();
      hId = savedHospital._id;
    }

    const userData = {
      name, 
      phone: identifier,
      password: hashedPassword, 
      role, 
      disease, 
      address, 
      bloodGroup, 
      sex, 
      dob, 
      isDonor,
      hospital: hId
    };

    // Only add email if it's a non-empty string to avoid unique index collisions with empty strings
    if (email && email.trim() !== '') {
      userData.email = email;
    }

    const user = new User(userData);
    await user.save();

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '24h' }, (err, token) => {
      if (err) throw err;
      const userResponse = { ...user._doc };
      delete userResponse.password;
      res.json({ token, user: userResponse });
    });
  } catch (err) {
    console.error('REGISTRATION ERROR:', err);
    res.status(500).json({ msg: 'Server error', details: err.message });
  }
});

// 2. Login: Direct Phone/Password
router.post('/login', async (req, res) => {
  try {
    const { phone, password, role, hospitalId } = req.body;
    const identifier = role === 'admin' ? hospitalId : phone;
    
    if (!identifier || !password) return res.status(400).json({ msg: 'Credentials are required' });

    const user = await User.findOne({ phone: identifier, role }); 
    if (!user) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '24h' }, (err, token) => {
      if (err) throw err;
      const userResponse = { ...user._doc };
      delete userResponse.password;
      res.json({ token, user: userResponse });
    });
  } catch (err) {
    console.error('Login Route Error:', err);
    res.status(500).json({ msg: 'Server error', details: err.message });
  }
});

// Get Current User Profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    const user = await User.findById(decoded.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
});

// Update User Profile
router.put('/profile', async (req, res) => {
  try {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    
    const { name, email, disease, address, bloodGroup, sex, dob, isDonor } = req.body;
    
    const profileFields = {};
    if (name) profileFields.name = name;
    if (email) profileFields.email = email;
    if (disease !== undefined) profileFields.disease = disease;
    if (address !== undefined) profileFields.address = address;
    if (bloodGroup) profileFields.bloodGroup = bloodGroup;
    if (sex) profileFields.sex = sex;
    if (dob) profileFields.dob = dob;
    if (isDonor !== undefined) profileFields.isDonor = isDonor;

    let user = await User.findById(decoded.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    user = await User.findByIdAndUpdate(
      decoded.user.id,
      { $set: profileFields },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
