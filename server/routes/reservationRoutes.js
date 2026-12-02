const express = require('express');
const Reservation = require('../models/Reservation');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
  try {
    const { date, time, guests, reservationType, specialRequirements } = req.body;
    if (!date || !time || !guests || Number(guests) < 1) {
      return res.status(400).json({ message: 'Valid date, time, and guest count are required' });
    }

    const conflict = await Reservation.findOne({
      date,
      time,
      status: { $ne: 'cancelled' }
    });
    if (conflict) {
      return res.status(409).json({ message: 'That date and time slot is already booked' });
    }

    const reservation = await Reservation.create({
      userId: req.user.id,
      date,
      time,
      guests: Number(guests),
      reservationType: reservationType || 'table',
      specialRequirements: specialRequirements || '',
      status: 'pending'
    });

    res.status(201).json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const allReservations = await Reservation.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
      return res.json(allReservations);
    }

    const myReservations = await Reservation.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(myReservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (reservation.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this reservation' });
    }

    if (req.body.status && req.user.role !== 'admin' && req.body.status !== 'cancelled') {
      return res.status(403).json({ message: 'Customers can only cancel reservations' });
    }

    const updated = await Reservation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (reservation.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this reservation' });
    }

    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reservation removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;