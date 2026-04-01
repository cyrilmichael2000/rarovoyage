import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const socket = io('http://localhost:5001')

    socket.on('booking:created', (data) => {
      const id = Date.now()
      setNotifications(prev => [...prev, { id, message: data.message }])
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id))
      }, 5000)
    })

    return () => socket.disconnect()
  }, [])

  if (notifications.length === 0) return null

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {notifications.map(n => (
        <div key={n.id} style={{
          background: '#1e1e18',
          border: '1px solid rgba(200,169,110,0.4)',
          color: '#f0ede6',
          padding: '12px 20px',
          borderRadius: 10,
          fontSize: '0.875rem',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          animation: 'slideIn 0.3s ease'
        }}>
          🔔 {n.message}
        </div>
      ))}
    </div>
  )
}