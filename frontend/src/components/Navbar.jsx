import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
  const updateUser = () => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
    else setUser(null)
  }
  updateUser()
  window.addEventListener('storage', updateUser)
  return () => window.removeEventListener('storage', updateUser)
}, [])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/')
  }

  return (
    <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', height:56, background:'#0a0a08', borderBottom:'1px solid #222', position:'fixed', top:0, left:0, right:0, zIndex:100 }}>
      
      <div style={{ display:'flex', alignItems:'center', gap:16, flexShrink:0 }}>
        <Link to="/" style={{ fontFamily:'Georgia, serif', fontSize:'1rem', color:'#c8a96e', textDecoration:'none' }}>RaroVoyage</Link>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        {user ? (
          <>
            <span style={{ color:'#888', fontSize:'0.8rem' }}>{user.name.split(' ')[0]}</span>
            <Link to="/explore" style={{ color:'#888', textDecoration:'none', fontSize:'0.82rem' }}>Explore</Link>
            <Link to="/bookings" style={{ color:'#888', textDecoration:'none', fontSize:'0.8rem' }}>Bookings</Link>
            {user.role === 'admin' && (
              <Link to="/admin" style={{ color:'#888', textDecoration:'none', fontSize:'0.8rem' }}>Admin</Link>
            )}
            <button onClick={logout} style={{ background:'none', border:'none', color:'#888', cursor:'pointer', fontSize:'0.8rem', padding:0 }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color:'#888', textDecoration:'none', fontSize:'0.82rem' }}>Login</Link>
            <Link to="/register" style={{ background:'#c8a96e', color:'#0a0a08', padding:'5px 12px', borderRadius:6, textDecoration:'none', fontSize:'0.8rem' }}>Sign up</Link>
          </>
        )}
      </div>

    </nav>
  )
}