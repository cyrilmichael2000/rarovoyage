const express = require('express')
const router = express.Router()
const pool = require('../db')
const { createClient } = require('redis')

const redis = createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:6379`
})
redis.on('error', err => console.error('Redis error:', err))
redis.connect()

const CACHE_TTL = 300

router.get('/', async (req, res) => {
  try {
    const cacheKey = 'places:all'
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.json({ data: JSON.parse(cached), source: 'cache' })
    }
    const result = await pool.query('SELECT * FROM places ORDER BY rating DESC')
    await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(result.rows))
    res.json({ data: result.rows, source: 'db' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const cacheKey = `place:${req.params.id}`
    const cached = await redis.get(cacheKey)
    if (cached) {
      return res.json({ data: JSON.parse(cached), source: 'cache' })
    }
    const result = await pool.query(
      'SELECT * FROM places WHERE id = $1',
      [req.params.id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Place not found' })
    }
    await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(result.rows[0]))
    res.json({ data: result.rows[0], source: 'db' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router