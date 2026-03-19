CREATE TABLE IF NOT EXISTS places (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  description TEXT,
  location    VARCHAR(200),
  region      VARCHAR(100),
  category    VARCHAR(50),
  rating      DECIMAL(3,2) DEFAULT 0,
  price_range VARCHAR(20),
  latitude    DECIMAL(10,8),
  longitude   DECIMAL(11,8),
  created_at  TIMESTAMP DEFAULT NOW()
);

INSERT INTO places (name, description, location, region, category, price_range, rating) VALUES
  ('Praia da Ursa', 'Wild hidden beach, steep cliff trail, no crowds.', 'Sintra', 'Lisboa', 'beach', 'free', 4.9),
  ('Mata do Buçaco', 'Ancient forest with 700 tree species and hidden fountains.', 'Mealhada', 'Centro', 'nature', 'free', 4.8),
  ('Aldeia de Monsanto', 'Village built between giant granite boulders.', 'Idanha-a-Nova', 'Centro', 'village', 'free', 4.7),
  ('Castelo Marvão', 'Medieval village at 862m, views over Spain and Portugal.', 'Marvão', 'Alentejo', 'castle', 'low', 4.7)
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);