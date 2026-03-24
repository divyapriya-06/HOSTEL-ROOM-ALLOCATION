const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Student = require('../models/Student');
const Room = require('../models/Room');
const Hostel = require('../models/Hostel');

// Get all requests
router.get('/', async (req, res) => {
  try {
    const requests = await Request.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Helper to MOVE or DELETE student
const handleStudentMove = async (request, allocatedRoom, io) => {
    const student = await Student.findOne({ rollNo: request.rollNumber });
    if (!student) return;

    const oldHostel = student.hostelName;

    if (request.type === 'Vacate Hostel') {
        // Find and remove from current room
        if (student.roomNumber) {
            await Room.findOneAndUpdate(
                { roomNumber: student.roomNumber, hostelName: student.hostelName },
                { $pull: { occupants: student._id } }
            );
        }
        
        // PHYSICAL DELETION (As requested!)
        await Student.findByIdAndDelete(student._id);
        console.log(`🗑️ Student ${student.name} physically deleted on Vacate approval.`);
        
        // Also delete their requests
        await Request.deleteMany({ rollNumber: student.rollNo });

        await updateHostelStats(oldHostel);
        if (io) io.emit('userRegistered', {}); // refresh UI screens
    } else if (request.type === 'Room Change' && allocatedRoom) {
        // Move to new room
        if (student.roomNumber) {
            await Room.findOneAndUpdate(
                { roomNumber: student.roomNumber, hostelName: student.hostelName },
                { $pull: { occupants: student._id } }
            );
        }
        await Room.findOneAndUpdate(
            { roomNumber: allocatedRoom.roomNumber, hostelName: allocatedRoom.hostelName },
            { $addToSet: { occupants: student._id } }
        );

        student.roomNumber = allocatedRoom.roomNumber;
        student.hostelName = allocatedRoom.hostelName;
        student.floor = allocatedRoom.floor || student.floor;
        await student.save();
        
        await updateHostelStats(oldHostel);
        if (oldHostel !== allocatedRoom.hostelName) await updateHostelStats(allocatedRoom.hostelName);
        if (io) io.emit('userRegistered', {}); 
    }
};

// ... (other exports and stats helpers)
const updateHostelStats = async (hostelName) => {
    if (!hostelName) return;
    const rooms = await Room.find({ hostelName });
    const studentsCount = await Student.countDocuments({ hostelName, status: 'Approved' });
    let vacancies = 0;
    rooms.forEach(r => { vacancies += (r.capacity - r.occupants.length); });
    await Hostel.findOneAndUpdate({ name: hostelName }, { totalStudents: studentsCount, vacancies: vacancies });
};

router.post('/', async (req, res) => {
  try {
    const newReq = new Request(req.body);
    await newReq.save();
    const io = req.app.get('socketio');
    if (newReq.status === 'Approved') await handleStudentMove(newReq, req.body.allocatedRoom, io);
    if (io) io.emit('requestCreated', newReq);
    res.status(201).json(newReq);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { status, allocatedRoom } = req.body;
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    const oldStatus = request.status;
    const updated = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const io = req.app.get('socketio');
    if (status === 'Approved' && oldStatus !== 'Approved') await handleStudentMove(updated, allocatedRoom, io);
    if (io) io.emit('requestUpdated', updated);
    res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
