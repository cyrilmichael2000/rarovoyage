const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')

const app = express()
app.use(cors())

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'realtime', connections: io.engine.clientsCount })
})

// Track connected users
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`)

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`)
  })
})

// Endpoint backend calls to emit booking event
app.use(express.json())
app.post('/notify/booking', (req, res) => {
  const { place_name, region } = req.body
  io.emit('booking:created', {
    message: `Someone just booked ${place_name} in ${region}!`,
    place_name,
    region,
    timestamp: new Date()
  })
  res.json({ ok: true })
})

const PORT = process.env.PORT || 5001
server.listen(PORT, () => console.log(`Realtime service running on port ${PORT}`))