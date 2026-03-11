import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const router = express.Router();

const jwtSecret = process.env.JWT_SECRET || 'change-me-in-production';

// Register new user -- service communication: frontend → backend → database
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, whatsapp } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (email, password, name, whatsapp) VALUES ($1, $2, $3, $4) RETURNING id, email, name',
      [email, hashedPassword, name, whatsapp || null]
    );

    const user = rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '8h' });

    return res.status(201).json({ message: 'User registered via backend service and PostgreSQL', user, token });
  } catch (error) {
    console.error('auth/register error', error);
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// Login existing user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const { rows } = await pool.query('SELECT id, email, password, name FROM users WHERE email = $1', [email]);
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '8h' });

    return res.json({ message: 'Login successful via backend service', user: { id: user.id, email: user.email, name: user.name }, token });
  } catch (error) {
    console.error('auth/login error', error);
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

export default router;
