require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')

const healthRouter = require('./routes/health')
const placesRouter = require('./routes/places')
const authRouter = require('./routes/auth')
const bookingsRouter = require('./routes/bookings')
const adminRouter = require('./routes/admin')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())


// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
})
app.use('/api/', limiter)

// Routes
app.use('/api/health', healthRouter)
// ...under the health route:
app.use('/api/places', placesRouter)

app.use('/api/auth', authRouter)

app.use('/api/bookings', bookingsRouter)

app.use('/api/admin', adminRouter)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

