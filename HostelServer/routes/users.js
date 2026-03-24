const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Warden = require('../models/Warden');

// Get all students
router.get('/students', async (req, res) => {
  try {
    const students = await Student.find().select('-password');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all wardens
router.get('/wardens', async (req, res) => {
  try {
    const wardens = await Warden.find().select('-password');
    res.json(wardens);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve student
router.put('/students/:id/approve', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (student.status === 'Approved') return res.json({ message: 'Already approved' });
    student.status = 'Approved';
    await student.save();
    res.json({ message: 'Student approved successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete student (Cleanup room!)
router.delete('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (student.roomNumber && student.hostelName) {
      const Room = require('../models/Room');
      await Room.findOneAndUpdate(
        { roomNumber: student.roomNumber, hostelName: student.hostelName },
        { $pull: { occupants: student._id } }
      );
    }
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Approve warden
router.put('/wardens/:id/approve', async (req, res) => {
  try {
    const warden = await Warden.findById(req.params.id);
    if (!warden) return res.status(404).json({ message: 'Warden not found' });
    warden.status = 'Approved';
    await warden.save();
    res.json({ message: 'Warden approved successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT ON HOLD warden
router.put('/wardens/:id/hold', async (req, res) => {
  try {
    await Warden.findByIdAndUpdate(req.params.id, { status: 'Holding' });
    res.json({ message: 'Warden on hold' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE WARDEN (Missing route fixed!)
router.delete('/wardens/:id', async (req, res) => {
  try {
    const warden = await Warden.findById(req.params.id);
    if (!warden) return res.status(404).json({ message: 'Warden not found' });
    await Warden.findByIdAndDelete(req.params.id);
    console.log(`🗑️ Deleted Warden: ${warden.name}`);
    res.json({ message: 'Warden deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
