import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getPlaces } from '../services/api'

export default function Home() {
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    getPlaces()
      .then(res => setFeatured(res.data.data.slice(0, 3)))
      .catch(() => {})
  }, [])

  return (
    <div style={{ paddingTop: 64, minHeight:'100vh', background:'#0a0a08', color:'#f0ede6' }}>
      <div style={{ maxWidth:1000, margin:'0 auto', padding:'80px 32px' }}>
        <div style={{ display:'inline-block', background:'rgba(200,169,110,0.1)', border:'1px solid rgba(200,169,110,0.3)', color:'#c8a96e', padding:'6px 16px', borderRadius:100, fontSize:'0.8rem', letterSpacing:'0.1em', marginBottom:24 }}>
          🇵🇹 Hidden Portugal
        </div>
        <h1 style={{ fontFamily:'Georgia, serif', fontSize:'clamp(2.5rem, 6vw, 4.5rem)', lineHeight:1.1, marginBottom:24 }}>
          Discover Places<br /><em style={{ color:'#c8a96e' }}>Nobody Knows</em>
        </h1>
        <p style={{ fontSize:'1.1rem', color:'#888', maxWidth:500, lineHeight:1.7, marginBottom:40 }}>
          Authentic hidden gems across Portugal — wild beaches, forgotten villages, secret trails.
        </p>
        <div style={{ display:'flex', gap:16 }}>
          <Link to="/explore" style={{ background:'#c8a96e', color:'#0a0a08', padding:'14px 32px', borderRadius:8, textDecoration:'none', fontWeight:500 }}>
            Explore Places →
          </Link>
          <Link to="/register" style={{ border:'1px solid #333', color:'#f0ede6', padding:'14px 32px', borderRadius:8, textDecoration:'none' }}>
            Join Free
          </Link>
        </div>

        {featured.length > 0 && (
          <div style={{ marginTop:80 }}>
            <h2 style={{ fontFamily:'Georgia, serif', fontSize:'1.8rem', marginBottom:32 }}>Top Hidden Gems</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:24 }}>
              {featured.map(place => (
                <Link to={`/place/${place.id}`} key={place.id} style={{ background:'#141410', border:'1px solid #222', borderRadius:12, padding:24, textDecoration:'none', color:'inherit', display:'block' }}>
                  <div style={{ fontSize:'0.75rem', color:'#c8a96e', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>{place.region}</div>
                  <div style={{ fontFamily:'Georgia, serif', fontSize:'1.1rem', marginBottom:8 }}>{place.name}</div>
                  <div style={{ fontSize:'0.85rem', color:'#888', lineHeight:1.6 }}>{place.description}</div>
                  <div style={{ marginTop:16, color:'#c8a96e', fontSize:'0.9rem' }}>★ {place.rating}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}