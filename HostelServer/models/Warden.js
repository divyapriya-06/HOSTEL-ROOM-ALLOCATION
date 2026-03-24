const mongoose = require('mongoose');

const WardenSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'warden' },
  hostelName: { type: String, default: 'Yamuna' },
  gender: { type: String },
  status: { type: String, enum: ['Approved', 'Pending', 'Holding'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Warden', WardenSchema);
