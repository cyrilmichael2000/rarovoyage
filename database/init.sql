-- RaroVoyage database initialization
-- Tables: users, trips, bookings, photos

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  whatsapp VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  location VARCHAR(100),
  date DATE NOT NULL,
  time TIME,
  price DECIMAL(10,2),
  max_spots INTEGER DEFAULT 8,
  spots_remaining INTEGER DEFAULT 8,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  trip_id INTEGER REFERENCES trips(id) ON DELETE CASCADE,
  number_of_people INTEGER NOT NULL,
  dietary_restrictions TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, trip_id)
);

CREATE TABLE IF NOT EXISTS photos (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  trip_id INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  image_url VARCHAR(500) NOT NULL,
  caption TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_trip ON bookings(trip_id);
CREATE INDEX IF NOT EXISTS idx_photos_user ON photos(user_id);

-- sample trips
INSERT INTO trips (title, description, location, date, time, price, max_spots, spots_remaining, image_url)
VALUES
  ('Hidden Beach Adventure', 'Secret beaches near Leiria', 'Praia da Vieira', '2025-03-15', '10:30', 15, 8, 8, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600'),
  ('Medieval Village Explorer', 'Explore Óbidos', 'Óbidos', '2025-03-22', '09:00', 20, 8, 8, 'https://images.unsplash.com/photo-1555881677-6ccf2739af08?w=600'),
  ('Coastal Cliffs & Caves', 'Nazaré Cliffs', 'Nazaré', '2025-03-29', '11:00', 18, 8, 8, 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600')
ON CONFLICT DO NOTHING;
