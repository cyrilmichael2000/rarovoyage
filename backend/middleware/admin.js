const jwt = require('jsonwebtoken')
const pool = require('../db')

const JWT_SECRET = process.env.JWT_SECRET

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const result = await pool.query(
      'SELECT id, role FROM users WHERE id = $1', [decoded.userId]
    )
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' })
    }
    if (result.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' })
    }
    req.userId = decoded.userId
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}