const mongoose = require('mongoose');

const HostelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Girl', 'Boy'], required: true },
  totalStudents: { type: Number, default: 0 },
  totalWardens: { type: Number, default: 0 },
  vacancies: { type: Number, default: 0 },
  cotAvailability: {
    '2-Cot': { type: Number, default: 0 },
    '4-Cot': { type: Number, default: 0 },
    '6-Cot': { type: Number, default: 0 }
  }
});

module.exports = mongoose.model('Hostel', HostelSchema);
