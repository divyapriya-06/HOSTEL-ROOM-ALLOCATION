const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true },
  hostelName: { type: String, required: true },
  floor: { type: String },
  cotType: { type: String, enum: ['2-Cot', '4-Cot', '6-Cot'], required: true },
  occupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  capacity: { type: Number, required: true }
});

// Virtual for vacancy count
RoomSchema.virtual('vacancyCount').get(function() {
  return this.capacity - this.occupants.length;
});

RoomSchema.set('toJSON', { virtuals: true });
RoomSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Room', RoomSchema);
