const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' },
  rollNo: { type: String, required: true, unique: true },
  hostelName: { type: String, default: 'Yamuna' },
  roomNumber: { type: String },
  floor: { type: String },
  gender: { type: String },
  status: { type: String, enum: ['Approved', 'Pending', 'Holding', 'Vacated'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
