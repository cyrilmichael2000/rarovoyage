import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM trips ORDER BY date');
    res.json({ message: 'Data retrieved from PostgreSQL (Service 3)', trips: rows });
  } catch (error) {
    console.error('trips/list error', error);
    res.status(500).json({ message: 'Unable to fetch trips', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM trips WHERE id = $1', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    res.json({ message: 'Data retrieved from PostgreSQL (Service 3)', trip: rows[0] });
  } catch (error) {
    console.error('trips/detail error', error);
    res.status(500).json({ message: 'Unable to fetch trip', error: error.message });
  }
});

export default router;
