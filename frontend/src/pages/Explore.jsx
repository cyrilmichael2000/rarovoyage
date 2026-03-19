import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getPlaces } from '../services/api'

export default function Explore() {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPlaces()
      .then(res => setPlaces(res.data.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ paddingTop:64, minHeight:'100vh', background:'#0a0a08', color:'#f0ede6' }}>
      <div style={{ maxWidth:1000, margin:'0 auto', padding:'48px 32px' }}>
        <h1 style={{ fontFamily:'Georgia, serif', fontSize:'2rem', marginBottom:8 }}>Explore Hidden Portugal</h1>
        <p style={{ color:'#888', marginBottom:40 }}>All hidden places in our database</p>
        {loading ? (
          <p style={{ color:'#888' }}>Loading...</p>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:24 }}>
            {places.map(place => (
              <Link to={`/place/${place.id}`} key={place.id} style={{ background:'#141410', border:'1px solid #222', borderRadius:12, padding:24, textDecoration:'none', color:'inherit', display:'block' }}>
                <div style={{ fontSize:'0.75rem', color:'#c8a96e', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>{place.region}</div>
                <div style={{ fontFamily:'Georgia, serif', fontSize:'1.1rem', marginBottom:8 }}>{place.name}</div>
                <div style={{ fontSize:'0.85rem', color:'#888', lineHeight:1.6 }}>{place.description}</div>
                <div style={{ marginTop:16, color:'#c8a96e', fontSize:'0.9rem' }}>★ {place.rating}</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}