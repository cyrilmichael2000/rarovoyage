import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminGetPlaces, adminAddPlace, adminDeletePlace, adminUpdatePlace } from '../services/api'

const EMPTY_FORM = { name: '', description: '', location: '', region: '', category: '', price_range: 'free', rating: '4.5' }
const REGIONS = ['Lisboa', 'Centro', 'Norte', 'Alentejo', 'Algarve', 'Açores', 'Madeira']
const CATEGORIES = ['beach', 'nature', 'village', 'castle', 'lake', 'mountain', 'other']

export default function Admin() {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [showForm, setShowForm] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!user) { navigate('/login'); return }
    fetchPlaces()
  }, [])

  const fetchPlaces = () => {
    adminGetPlaces()
      .then(res => setPlaces(res.data.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      if (editing) {
        await adminUpdatePlace(editing, form)
        setMsg('Place updated successfully')
      } else {
        await adminAddPlace(form)
        setMsg('Place added successfully')
      }
      setForm(EMPTY_FORM)
      setEditing(null)
      setShowForm(false)
      fetchPlaces()
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error saving place')
    }
  }

  const handleEdit = (place) => {
    setForm({
      name: place.name,
      description: place.description || '',
      location: place.location || '',
      region: place.region || '',
      category: place.category || '',
      price_range: place.price_range || 'free',
      rating: place.rating || '4.5'
    })
    setEditing(place.id)
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await adminDeletePlace(id)
      setPlaces(places.filter(p => p.id !== id))
      setMsg('Place deleted')
    } catch (err) {
      setMsg('Failed to delete place')
    }
  }

  const handleCancel = () => {
    setForm(EMPTY_FORM)
    setEditing(null)
    setShowForm(false)
    setMsg('')
  }

  const input = (field, label, type = 'text') => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: '0.85rem', color: '#888', marginBottom: 6 }}>{label}</label>
      <input
        type={type}
        value={form[field]}
        onChange={e => setForm({ ...form, [field]: e.target.value })}
        style={{ width: '100%', background: '#1e1e18', border: '1px solid #2a2a22', color: '#f0ede6', padding: '10px 14px', borderRadius: 8, fontSize: '0.9rem', boxSizing: 'border-box' }}
      />
    </div>
  )

  const select = (field, label, options) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: '0.85rem', color: '#888', marginBottom: 6 }}>{label}</label>
      <select
        value={form[field]}
        onChange={e => setForm({ ...form, [field]: e.target.value })}
        style={{ width: '100%', background: '#1e1e18', border: '1px solid #2a2a22', color: '#f0ede6', padding: '10px 14px', borderRadius: 8, fontSize: '0.9rem', boxSizing: 'border-box' }}
      >
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )

  return (
    <div style={{ paddingTop: 64, minHeight: '100vh', background: '#0a0a08', color: '#f0ede6' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 32px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', marginBottom: 4 }}>Admin Dashboard</h1>
            <p style={{ color: '#888', fontSize: '0.9rem' }}>{places.length} places in database</p>
          </div>
          {!showForm && (
            <button onClick={() => setShowForm(true)}
              style={{ background: '#c8a96e', color: '#0a0a08', padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 500 }}>
              + Add Place
            </button>
          )}
        </div>

        {msg && (
          <div style={{ background: 'rgba(200,169,110,0.1)', border: '1px solid rgba(200,169,110,0.3)', color: '#c8a96e', padding: 12, borderRadius: 8, marginBottom: 24, fontSize: '0.9rem' }}>
            {msg}
          </div>
        )}

        {showForm && (
          <div style={{ background: '#141410', border: '1px solid #2a2a22', borderRadius: 12, padding: 32, marginBottom: 40 }}>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.4rem', marginBottom: 24 }}>
              {editing ? 'Edit Place' : 'Add New Place'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>{input('name', 'Place Name *')}</div>
                <div>{input('location', 'Location (city/area)')}</div>
                <div>{select('region', 'Region *', REGIONS)}</div>
                <div>{select('category', 'Category *', CATEGORIES)}</div>
                <div>{select('price_range', 'Price Range', ['free', 'low', 'medium', 'high'])}</div>
                <div>{input('rating', 'Rating (0-5)', 'number')}</div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#888', marginBottom: 6 }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  style={{ width: '100%', background: '#1e1e18', border: '1px solid #2a2a22', color: '#f0ede6', padding: '10px 14px', borderRadius: 8, fontSize: '0.9rem', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit"
                  style={{ background: '#c8a96e', color: '#0a0a08', padding: '10px 28px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                  {editing ? 'Save Changes' : 'Add Place'}
                </button>
                <button type="button" onClick={handleCancel}
                  style={{ background: 'transparent', color: '#888', padding: '10px 28px', borderRadius: 8, border: '1px solid #333', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p style={{ color: '#888' }}>Loading...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {places.map(place => (
              <div key={place.id} style={{ background: '#141410', border: '1px solid #222', borderRadius: 10, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', marginBottom: 4 }}>{place.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#888' }}>
                    {place.region} · {place.location} · {place.category} · ★ {place.rating} · {place.price_range}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button onClick={() => handleEdit(place)}
                    style={{ background: 'transparent', color: '#c8a96e', padding: '6px 16px', borderRadius: 6, border: '1px solid rgba(200,169,110,0.3)', cursor: 'pointer', fontSize: '0.85rem' }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(place.id, place.name)}
                    style={{ background: 'transparent', color: '#e88', padding: '6px 16px', borderRadius: 6, border: '1px solid rgba(200,80,80,0.3)', cursor: 'pointer', fontSize: '0.85rem' }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}