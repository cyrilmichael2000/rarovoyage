import express from 'express';
import pool from '../db.js';
import authMiddleware from '../utils/authMiddleware.js';

const router = express.Router();

router.get('/:id/profile', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (Number(id) !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const userResult = await pool.query('SELECT id, email, name, whatsapp, created_at FROM users WHERE id = $1', [id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const bookingsResult = await pool.query(
      `SELECT b.*, t.title, t.location, t.date, t.time, t.price
       FROM bookings b
       JOIN trips t ON b.trip_id = t.id
       WHERE b.user_id = $1
       ORDER BY b.booked_at DESC`,
      [id]
    );

    const photosResult = await pool.query('SELECT * FROM photos WHERE user_id = $1 ORDER BY uploaded_at DESC', [id]);

    return res.json({
      message: 'Profile data loaded from backend + DB',
      user: userResult.rows[0],
      trips: bookingsResult.rows,
      photos: photosResult.rows,
    });
  } catch (error) {
    console.error('users/profile error', error);
    res.status(500).json({ message: 'Unable to fetch profile', error: error.message });
  }
});

router.post('/:id/photos', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { tripId, imageUrl, caption } = req.body;
    if (Number(id) !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (!imageUrl) {
      return res.status(400).json({ message: 'imageUrl is required' });
    }

    const result = await pool.query(
      'INSERT INTO photos (user_id, trip_id, image_url, caption) VALUES ($1, $2, $3, $4) RETURNING *',
      [id, tripId || null, imageUrl, caption || null]
    );

    res.status(201).json({ message: 'Photo saved to PostgreSQL', photo: result.rows[0] });
  } catch (error) {
    console.error('users/photos error', error);
    res.status(500).json({ message: 'Unable to upload photo', error: error.message });
  }
});

export default router;
