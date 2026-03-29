const express = require('express')
const router = express.Router()
const pool = require('../db')
const admin = require('../middleware/admin')
const { createClient } = require('redis')

const redis = createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:6379`
})
redis.on('error', err => console.error('Redis error:', err))
redis.connect()

// GET all places
router.get('/places', admin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM places ORDER BY id DESC')
    res.json({ data: result.rows })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST add new place
router.post('/places', admin, async (req, res) => {
  try {
    const { name, description, location, region, category, price_range, rating } = req.body
    if (!name || !region || !category) {
      return res.status(400).json({ error: 'name, region and category are required' })
    }
    const result = await pool.query(
      'INSERT INTO places (name, description, location, region, category, price_range, rating) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [name, description, location, region, category, price_range || 'free', rating || 0]
    )
    await redis.del('places:all')
    res.status(201).json({ data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE place
router.delete('/places/:id', admin, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM places WHERE id = $1 RETURNING id', [req.params.id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Place not found' })
    }
    await redis.del('places:all')
    await redis.del(`place:${req.params.id}`)
    res.json({ message: 'Place deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH update place
router.patch('/places/:id', admin, async (req, res) => {
  try {
    const { name, description, location, region, category, price_range, rating } = req.body
    const result = await pool.query(
      'UPDATE places SET name=$1, description=$2, location=$3, region=$4, category=$5, price_range=$6, rating=$7 WHERE id=$8 RETURNING *',
      [name, description, location, region, category, price_range, rating, req.params.id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Place not found' })
    }
    await redis.del('places:all')
    await redis.del(`place:${req.params.id}`)
    res.json({ data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router