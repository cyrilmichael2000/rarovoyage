import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/api'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await login(form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      window.dispatchEvent(new Event('storage'))
      window.location.href = '/'
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ paddingTop:64, minHeight:'100vh', background:'#0a0a08', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'#141410', border:'1px solid #222', borderRadius:16, padding:48, width:'100%', maxWidth:400 }}>
        <h2 style={{ fontFamily:'Georgia, serif', fontSize:'1.6rem', color:'#f0ede6', marginBottom:8 }}>Welcome back</h2>
        <p style={{ color:'#888', fontSize:'0.9rem', marginBottom:32 }}>Sign in to your account</p>
        {error && <div style={{ background:'rgba(200,80,80,0.1)', border:'1px solid rgba(200,80,80,0.3)', color:'#e88', padding:12, borderRadius:8, fontSize:'0.85rem', marginBottom:20 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block', fontSize:'0.85rem', color:'#888', marginBottom:8 }}>Email</label>
            <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              style={{ width:'100%', background:'#1e1e18', border:'1px solid #2a2a22', color:'#f0ede6', padding:'12px 16px', borderRadius:8, fontSize:'0.95rem', boxSizing:'border-box' }} />
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block', fontSize:'0.85rem', color:'#888', marginBottom:8 }}>Password</label>
            <input type="password" required value={form.password} onChange={e => setForm({...form, password: e.target.value})}
              style={{ width:'100%', background:'#1e1e18', border:'1px solid #2a2a22', color:'#f0ede6', padding:'12px 16px', borderRadius:8, fontSize:'0.95rem', boxSizing:'border-box' }} />
          </div>
          <button type="submit" disabled={loading}
            style={{ width:'100%', background:'#c8a96e', color:'#0a0a08', padding:14, borderRadius:8, fontSize:'0.95rem', fontWeight:500, border:'none', cursor:'pointer', marginTop:8 }}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p style={{ textAlign:'center', marginTop:24, fontSize:'0.9rem', color:'#888' }}>
          No account? <Link to="/register" style={{ color:'#c8a96e' }}>Sign up free</Link>
        </p>
      </div>
    </div>
  )
}