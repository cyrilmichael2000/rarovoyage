const express = require('express')
const router = express.Router()
const pool = require('../db')

// GET all places
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM places ORDER BY rating DESC')
    res.json({ data: result.rows })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET single place
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM places WHERE id = $1',
      [req.params.id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Place not found' })
    }
    res.json({ data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router