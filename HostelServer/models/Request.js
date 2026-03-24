const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  studentName: String,
  rollNumber: String,
  department: String,
  currentRoom: String,
  currentHostel: String,
  floor: String,
  wardenName: String,
  reason: String,
  type: { type: String, enum: ['Room Change', 'Vacate Hostel'] },
  targetHostel: String,
  phoneNumber: String,
  parentsDetails: String,
  wardenStatus: { type: String, default: 'Pending' },
  status: { type: String, enum: ['All', 'Pending', 'Approved', 'Rejected', 'Holding'], default: 'Pending' },
  allocatedRoom: { type: Object, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Request', RequestSchema);
