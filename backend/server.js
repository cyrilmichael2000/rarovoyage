import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import tripRoutes from './routes/trips.js';
import bookingRoutes from './routes/bookings.js';
import userRoutes from './routes/users.js';
import pool from './db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({ message: 'Backend (Service 2) is healthy' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const port = process.env.PORT || 5000;

const init = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('Connected to DB');
    app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
  } catch (error) {
    console.error('Failed to connect to DB', error);
    process.exit(1);
  }
};

init();
