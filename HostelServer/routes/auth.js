const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Admin = require('../models/Admin');
const Warden = require('../models/Warden');
const Student = require('../models/Student');

const JWT_SECRET = process.env.JWT_SECRET || 'yoursecretkey';

// Helper to find user across any collection
const findUserByEmail = async (email) => {
  let user = await Admin.findOne({ email });
  if (user) return { user, role: 'admin' };
  user = await Warden.findOne({ email });
  if (user) return { user, role: 'warden' };
  user = await Student.findOne({ email });
  if (user) return { user, role: 'student' };
  return null;
};

// Login (STRICT Status Check)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await findUserByEmail(email);
    if (!result) return res.status(404).json({ message: 'User not found' });
    
    const { user, role } = result;

    // Admin always gets in, everyone else must be APPROVED only
    if (role !== 'admin') {
      if (user.status === 'Vacated') {
        return res.status(444).json({ message: 'You have vacated the hostel. Re-registration required.' });
      }
      if (user.status !== 'Approved') {
        const msg = user.status === 'Holding' 
          ? 'Your account is on hold. Contact Support.' 
          : 'Attendance/Account pending admin approval.';
        return res.status(403).json({ message: msg });
      }
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        uid: user._id, 
        name: user.name, 
        email: user.email, 
        role: role,
        hostelName: user.hostelName || '',
        roomNumber: user.roomNumber || 'N/A',
        rollNo: user.rollNo || ''
      }
    });

  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Register
router.post('/register', async (req, res) => {
  const { name, email, password, role, hostelName, rollNo } = req.body;
  try {
    const existing = await findUserByEmail(email);
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    let newUser;

    if (role === 'warden') {
      newUser = new Warden({ name, email, password: hashedPassword, hostelName });
    } else {
      newUser = new Student({ 
        name, email, 
        password: hashedPassword, 
        role: 'student', 
        rollNo: rollNo || `S${Date.now().toString().slice(-6)}`, 
        hostelName 
      });
    }

    await newUser.save();
    
    // Notify ADMIN in real-time
    const io = req.app.get('socketio');
    if (io) io.emit('userRegistered', { name: newUser.name, role: role });

    res.status(201).json({ message: 'Registration successful', role: role });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
