const express = require('express');
const router = express.Router();
const Hostel = require('../models/Hostel');

const Room = require('../models/Room');

// Get all hostels
router.get('/', async (req, res) => {
  try {
    const hostels = await Hostel.find();
    res.json(hostels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get rooms for a hostel
router.get('/:hostelName/rooms', async (req, res) => {
  try {
    const rooms = await Room.find({ hostelName: req.params.hostelName });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update hostel data
router.put('/:id', async (req, res) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const io = req.app.get('socketio');
    if (io) io.emit('hostelUpdated', hostel);
    res.json(hostel);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
