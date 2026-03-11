import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@database:5432/rarovoyage'
});

async function ensureDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS trips (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      price NUMERIC NOT NULL,
      spots_left INT NOT NULL
    );
  `);
}

app.get('/api/status', (req, res) => {
  res.json({ status: 'OK', service: 'RaroVoyage backend' });
});

app.get('/api/trips', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, location, date, price, spots_left AS "spotsLeft" FROM trips ORDER BY id LIMIT 20');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database read failed' });
  }
});

app.post('/api/trips', async (req, res) => {
  const { title, location, date, price, spotsLeft } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO trips (title, location, date, price, spots_left) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [title, location, date, price, spotsLeft]
    );
    res.status(201).json({ id: rows[0].id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database insert failed' });
  }
});

const port = process.env.PORT || 4000;

ensureDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Backend API running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Database initialization failed', err);
    process.exit(1);
  });
