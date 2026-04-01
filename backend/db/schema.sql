CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS places (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  location VARCHAR(200),
  region VARCHAR(100),
  category VARCHAR(50),
  rating DECIMAL(3,2) DEFAULT 0,
  price_range VARCHAR(20),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  place_id INTEGER REFERENCES places(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  people INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO places (name, description, location, region, category, price_range, rating) VALUES
  ('Praia da Ursa', 'Wild hidden beach, steep cliff trail.', 'Sintra', 'Lisboa', 'beach', 'free', 4.9),
  ('Mata do Bucaco', 'Ancient forest with 700 tree species.', 'Mealhada', 'Centro', 'nature', 'free', 4.8),
  ('Aldeia de Monsanto', 'Village built between giant boulders.', 'Idanha-a-Nova', 'Centro', 'village', 'free', 4.7),
  ('Castelo Marvao', 'Medieval village at 862m altitude.', 'Marvao', 'Alentejo', 'castle', 'low', 4.7)
ON CONFLICT DO NOTHING;