const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true, min: 1 },
    reservationType: {
      type: String,
      enum: ['table', 'birthday', 'corporate', 'special_event'],
      default: 'table'
    },
    specialRequirements: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reservation', reservationSchema);