const express = require('express')
const router = express.Router()
const pool = require('../db')
const auth = require('../middleware/auth')
const http = require('http')

// GET my bookings
router.get('/', auth, async (req, res) => {
  try {
    const userResult = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId])
    const isAdmin = userResult.rows[0]?.role === 'admin'

    const query = isAdmin
      ? `SELECT b.*, p.name as place_name, p.location, p.region, p.category,
               u.name as user_name, u.email as user_email
         FROM bookings b
         JOIN places p ON b.place_id = p.id
         JOIN users u ON b.user_id = u.id
         ORDER BY b.created_at DESC`
      : `SELECT b.*, p.name as place_name, p.location, p.region, p.category
         FROM bookings b
         JOIN places p ON b.place_id = p.id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC`

    const result = await pool.query(query, isAdmin ? [] : [req.userId])
    res.json({ data: result.rows, isAdmin })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST create booking
router.post('/', auth, async (req, res) => {
  try {
    const { place_id, date, people } = req.body

    if (!place_id || !date || !people) {
      return res.status(400).json({ error: 'place_id, date and people are required' })
    }

    const result = await pool.query(
      'INSERT INTO bookings (user_id, place_id, date, people) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.userId, place_id, date, people]
    )
// Notify realtime service
const place = await pool.query('SELECT name, region FROM places WHERE id = $1', [place_id])
if (place.rows.length > 0) {
  fetch(`http://realtime:5001/notify/booking`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      place_name: place.rows[0].name,
      region: place.rows[0].region
    })
  }).catch(err => console.error('Realtime notify error:', err))
}

    res.status(201).json({ data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH cancel booking
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    // Make sure the booking belongs to this user
    const check = await pool.query(
      'SELECT id FROM bookings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    )
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' })
    }

    const result = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      ['cancelled', req.params.id]
    )

    res.json({ data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router