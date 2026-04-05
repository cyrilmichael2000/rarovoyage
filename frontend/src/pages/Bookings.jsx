import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getBookings, cancelBooking } from '../services/api'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBookings()
      .then(res => setBookings(res.data.data))
      .finally(() => setLoading(false))
  }, [])

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    try {
      await cancelBooking(id)
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b))
    } catch (err) {
      alert('Failed to cancel booking')
    }
  }

  const handleWhatsApp = (booking) => {
  const phone = '351913731363' // replace with your number e.g. 351912345678
  const msg = `Hello! I'd like to confirm my booking for *${booking.place_name}* in ${booking.location}. Date: ${booking.date.slice(0,10)}, People: ${booking.people}. Booking ID: #${booking.id}`
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank')
}

  const statusColor = (status) => {
    if (status === 'cancelled') return '#e88'
    if (status === 'confirmed') return '#4a7c59'
    return '#c8a96e'
  }

  if (loading) return <div style={{ paddingTop:100, textAlign:'center', color:'#888', background:'#0a0a08', minHeight:'100vh' }}>Loading...</div>

  return (
    <div style={{ paddingTop:64, minHeight:'100vh', background:'#0a0a08', color:'#f0ede6' }}>
      <div style={{ maxWidth:800, margin:'0 auto', padding:'48px 32px' }}>
        <h1 style={{ fontFamily:'Georgia, serif', fontSize:'2rem', marginBottom:8 }}>My Bookings</h1>
        <p style={{ color:'#888', marginBottom:40 }}>Manage your upcoming adventures</p>

        {bookings.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0' }}>
            <p style={{ color:'#888', marginBottom:24 }}>No bookings yet.</p>
            <Link to="/explore" style={{ background:'#c8a96e', color:'#0a0a08', padding:'12px 28px', borderRadius:8, textDecoration:'none' }}>Explore Places</Link>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {bookings.map(b => (
              <div key={b.id} style={{ background:'#141410', border:'1px solid #222', borderRadius:12, padding:24 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                  <div>
                    <div style={{ fontFamily:'Georgia, serif', fontSize:'1.2rem', marginBottom:4 }}>{b.place_name}</div>
                    {b.user_name && <div style={{ fontSize:'0.8rem', color:'#c8a96e', marginBottom:4 }}>Booked by: {b.user_name} ({b.user_email})</div>}
                    <div style={{ fontSize:'0.85rem', color:'#888' }}>{b.region} · {b.location}</div>
                  </div>
                  <span style={{ fontSize:'0.8rem', padding:'4px 12px', borderRadius:100, border:`1px solid ${statusColor(b.status)}`, color:statusColor(b.status) }}>
                    {b.status}
                  </span>
                </div>
                <div style={{ display:'flex', gap:24, fontSize:'0.85rem', color:'#888', marginBottom:20 }}>
                  <span>📅 {b.date.slice(0,10)}</span>
                  <span>👥 {b.people} {b.people === 1 ? 'person' : 'people'}</span>
                  <span>🆔 #{b.id}</span>
                </div>
                {b.status !== 'cancelled' && (
                  <div style={{ display:'flex', gap:12 }}>
                    <button onClick={() => handleWhatsApp(b)}
                      style={{ background:'#25D366', color:'#fff', padding:'8px 20px', borderRadius:8, border:'none', cursor:'pointer', fontSize:'0.85rem', fontWeight:500 }}>
                      Confirm on WhatsApp
                    </button>
                    <button onClick={() => handleCancel(b.id)}
                      style={{ background:'transparent', color:'#e88', padding:'8px 20px', borderRadius:8, border:'1px solid rgba(200,80,80,0.3)', cursor:'pointer', fontSize:'0.85rem' }}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}