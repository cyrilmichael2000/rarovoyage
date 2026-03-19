import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getPlace, createBooking } from '../services/api'

export default function PlaceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [place, setPlace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingForm, setBookingForm] = useState({ date: '', people: 1 })
  const [bookingMsg, setBookingMsg] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    getPlace(id)
      .then(res => setPlace(res.data.data))
      .finally(() => setLoading(false))
  }, [id])

  const handleBook = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    try {
      await createBooking({ place_id: place.id, date: bookingForm.date, people: bookingForm.people })
      setBookingMsg('Booking created! Go to My Bookings to confirm on WhatsApp.')
    } catch (err) {
      setBookingMsg(err.response?.data?.error || 'Booking failed')
    }
  }

  if (loading) return <div style={{ paddingTop:100, textAlign:'center', color:'#888', background:'#0a0a08', minHeight:'100vh' }}>Loading...</div>
  if (!place) return <div style={{ paddingTop:100, textAlign:'center', color:'#888', background:'#0a0a08', minHeight:'100vh' }}>Place not found. <Link to="/explore" style={{ color:'#c8a96e' }}>Back</Link></div>

  return (
    <div style={{ paddingTop:64, minHeight:'100vh', background:'#0a0a08', color:'#f0ede6' }}>
      <div style={{ maxWidth:800, margin:'0 auto', padding:'48px 32px' }}>
        <div style={{ fontSize:'0.8rem', color:'#c8a96e', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:12 }}>
          {place.region} · {place.location} · {place.category}
        </div>
        <h1 style={{ fontFamily:'Georgia, serif', fontSize:'2.5rem', marginBottom:16 }}>{place.name}</h1>
        <div style={{ display:'flex', gap:16, marginBottom:32 }}>
          <span style={{ color:'#c8a96e' }}>★ {place.rating}</span>
          <span style={{ background:'rgba(74,124,89,0.15)', color:'#4a7c59', padding:'4px 12px', borderRadius:100, fontSize:'0.85rem' }}>
            {place.price_range === 'free' ? 'Free access' : place.price_range}
          </span>
        </div>
        <p style={{ fontSize:'1.05rem', lineHeight:1.8, color:'#888', marginBottom:48 }}>{place.description}</p>

        <div style={{ background:'#141410', border:'1px solid #222', borderRadius:12, padding:24, marginBottom:32 }}>
          <h3 style={{ fontFamily:'Georgia, serif', fontSize:'1.2rem', marginBottom:20 }}>Book this place</h3>
          {bookingMsg && <div style={{ color:'#c8a96e', marginBottom:16, fontSize:'0.9rem' }}>{bookingMsg}</div>}
          <form onSubmit={handleBook} style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
            <div>
              <label style={{ display:'block', fontSize:'0.85rem', color:'#888', marginBottom:8 }}>Date</label>
              <input type="date" required value={bookingForm.date}
                onChange={e => setBookingForm({...bookingForm, date: e.target.value})}
                style={{ background:'#1e1e18', border:'1px solid #2a2a22', color:'#f0ede6', padding:'10px 14px', borderRadius:8, fontSize:'0.9rem' }} />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'0.85rem', color:'#888', marginBottom:8 }}>People</label>
              <input type="number" min="1" max="8" required value={bookingForm.people}
                onChange={e => setBookingForm({...bookingForm, people: parseInt(e.target.value)})}
                style={{ background:'#1e1e18', border:'1px solid #2a2a22', color:'#f0ede6', padding:'10px 14px', borderRadius:8, fontSize:'0.9rem', width:80 }} />
            </div>
            <button type="submit"
              style={{ background:'#c8a96e', color:'#0a0a08', padding:'10px 24px', borderRadius:8, border:'none', cursor:'pointer', fontWeight:500 }}>
              Book Now
            </button>
          </form>
        </div>

        <Link to="/explore" style={{ border:'1px solid #333', color:'#f0ede6', padding:'12px 24px', borderRadius:8, textDecoration:'none' }}>← Back to Explore</Link>
      </div>
    </div>
  )
}