import express from 'express';
import pool from '../db.js';
import authMiddleware from '../utils/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { tripId, numberOfPeople, dietaryRestrictions } = req.body;
    if (!tripId || !numberOfPeople) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const tripResult = await pool.query('SELECT spots_remaining FROM trips WHERE id = $1', [tripId]);
    if (tripResult.rows.length === 0) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const { spots_remaining } = tripResult.rows[0];
    if (spots_remaining < numberOfPeople) {
      return res.status(400).json({ message: 'Not enough spots remaining' });
    }

    const insertResult = await pool.query(
      'INSERT INTO bookings (user_id, trip_id, number_of_people, dietary_restrictions) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, tripId, numberOfPeople, dietaryRestrictions || null]
    );

    await pool.query('UPDATE trips SET spots_remaining = spots_remaining - $1 WHERE id = $2', [numberOfPeople, tripId]);

    const booking = insertResult.rows[0];

    const whatsappMessage = `Hi ${req.user.email}, your booking for trip ${tripId} has been created.`;

    return res.status(201).json({ message: 'Booking created via backend + database', booking, whatsappMessage });
  } catch (error) {
    console.error('bookings/create error', error);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'You already booked this trip' });
    }
    return res.status(500).json({ message: 'Booking failed', error: error.message });
  }
});

router.get('/user/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    if (Number(userId) !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { rows } = await pool.query(
      `SELECT b.*, t.title, t.location, t.date, t.time, t.price
       FROM bookings b
       JOIN trips t ON b.trip_id = t.id
       WHERE b.user_id = $1
       ORDER BY b.booked_at DESC`,
      [userId]
    );

    res.json({ message: 'User bookings loaded from database', bookings: rows });
  } catch (error) {
    console.error('bookings/user error', error);
    res.status(500).json({ message: 'Unable to get bookings', error: error.message });
  }
});

router.delete('/:bookingId', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;
    // ensure booking belongs to requester
    const bookingResult = await pool.query('SELECT * FROM bookings WHERE id = $1', [bookingId]);
    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    if (booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await pool.query('DELETE FROM bookings WHERE id = $1', [bookingId]);
    await pool.query('UPDATE trips SET spots_remaining = spots_remaining + $1 WHERE id = $2', [booking.number_of_people, booking.trip_id]);

    res.json({ message: 'Booking deleted, spots released', bookingId });
  } catch (error) {
    console.error('bookings/delete error', error);
    res.status(500).json({ message: 'Unable to delete booking', error: error.message });
  }
});

export default router;
