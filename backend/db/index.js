const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: 5432,
  database: 'rarovoyage',
  user: 'postgres',
  password: 'postgres'
})

module.exports = pool