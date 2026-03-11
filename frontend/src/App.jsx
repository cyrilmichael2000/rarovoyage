import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate, useParams } from 'react-router-dom';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const authToken = () => localStorage.getItem('rarovoyage_token');
const authHeader = () => ({ Authorization: `Bearer ${authToken()}` });

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message || 'Login failed');
    localStorage.setItem('rarovoyage_token', data.token);
    localStorage.setItem('rarovoyage_user', JSON.stringify(data.user));
    setError('');
    navigate('/trips');
  };

  return (
    <div className="page">
      <h2>Login</h2>
      <form onSubmit={submit} className="form">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        <button type="submit">Login</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}

function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [whatsapp, setWhatsapp] = React.useState('');
  const [error, setError] = React.useState('');

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, whatsapp }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message || 'Registration failed');
    localStorage.setItem('rarovoyage_token', data.token);
    localStorage.setItem('rarovoyage_user', JSON.stringify(data.user));
    setError('');
    navigate('/trips');
  };

  return (
    <div className="page">
      <h2>Register</h2>
      <form onSubmit={submit} className="form">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp" />
        <button type="submit">Register</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}

function Trips() {
  const [trips, setTrips] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch(`${API_URL}/api/trips`)
      .then((r) => r.json())
      .then((data) => {
        setTrips(data.trips || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading trips...</p>;

  return (
    <div className="page">
      <h2>Upcoming Trips</h2>
      <div className="grid">
        {trips.map((trip) => (
          <div className="card" key={trip.id}>
            <img src={trip.image_url} alt={trip.title} />
            <h3>{trip.title}</h3>
            <p>{trip.location}</p>
            <p>{new Date(trip.date).toLocaleDateString()}</p>
            <p>€{trip.price}</p>
            <p>{trip.spots_remaining} spots left</p>
            <NavLink to={`/trips/${trip.id}`} className="button">View</NavLink>
          </div>
        ))}
      </div>
    </div>
  );
}

function TripDetail() {
  const { id } = useParams();
  const [trip, setTrip] = React.useState(null);
  const [form, setForm] = React.useState({ numberOfPeople: 1, dietaryRestrictions: '' });
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    fetch(`${API_URL}/api/trips/${id}`)
      .then((r) => r.json())
      .then((data) => setTrip(data.trip || null));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    const token = authToken();
    if (!token) return setMessage('Please login first.');

    const userStr = localStorage.getItem('rarovoyage_user');
    const user = userStr ? JSON.parse(userStr) : null;
    const res = await fetch(`${API_URL}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ tripId: Number(id), numberOfPeople: Number(form.numberOfPeople), dietaryRestrictions: form.dietaryRestrictions }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.message || 'Booking failed');

    const whatsappText = encodeURIComponent(`Hello, I just booked ${form.numberOfPeople} spot(s) for ${trip.title}.`);
    window.open(`https://wa.me/${user?.whatsapp || ''}?text=${whatsappText}`);
    setMessage('Booking successful! WhatsApp message opened');
  };

  if (!trip) return <p>Loading trip details...</p>;

  return (
    <div className="page">
      <h2>{trip.title}</h2>
      <img className="full-image" src={trip.image_url} alt={trip.title} />
      <p>{trip.description}</p>
      <p>{trip.location} | {new Date(trip.date).toLocaleDateString()} {trip.time}</p>
      <p>Price: €{trip.price}</p>
      <p>Spots remaining: {trip.spots_remaining}</p>

      <form onSubmit={submit} className="form">
        <label>Number of people</label>
        <select value={form.numberOfPeople} onChange={(e) => setForm({ ...form, numberOfPeople: Number(e.target.value) })}>
          {[1,2,3,4].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <textarea value={form.dietaryRestrictions} onChange={(e) => setForm({ ...form, dietaryRestrictions: e.target.value })} placeholder="Dietary restrictions" />
        <button type="submit">Book Now</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

function Profile() {
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState('');
  const [upMsg, setUpMsg] = React.useState('');
  const [photoForm, setPhotoForm] = React.useState({ tripId: '', imageUrl: '', caption: '' });
  const userStr = localStorage.getItem('rarovoyage_user');
  const user = userStr ? JSON.parse(userStr) : null;

  const fetchProfile = () => {
    if (!user) return;
    fetch(`${API_URL}/api/users/${user.id}/profile`, { headers: authHeader() })
      .then((r) => r.json().then((d) => ({ status: r.status, data: d })))
      .then(({ status, data }) => {
        if (status < 200 || status >= 300) {
          setError(data.message || 'Profile load failed');
          return;
        }
        setData(data);
      })
      .catch((e) => setError(e.message));
  };

  React.useEffect(() => {
    fetchProfile();
  }, [user]);

  const uploadPhoto = async (e) => {
    e.preventDefault();
    if (!photoForm.imageUrl) {
      setUpMsg('Image URL is required');
      return;
    }
    const res = await fetch(`${API_URL}/api/users/${user.id}/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ tripId: photoForm.tripId || null, imageUrl: photoForm.imageUrl, caption: photoForm.caption }),
    });
    const d = await res.json();
    if (!res.ok) {
      setUpMsg(d.message || 'Upload failed');
      return;
    }
    setUpMsg('Photo uploaded successfully');
    setPhotoForm({ tripId: '', imageUrl: '', caption: '' });
    fetchProfile();
  };

  if (!user) return <p>Please login first.</p>;
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading profile...</p>;

  return (
    <div className="page">
      <h2>{data.user.name}'s Profile</h2>
      <p>Email: {data.user.email}</p>
      <p>WhatsApp: {data.user.whatsapp}</p>

      <h3>Bookings</h3>
      {data.trips.length === 0 ? <p>No bookings yet.</p> : (
        <ul>
          {data.trips.map((b) => (
            <li key={b.id}>
              {b.title} - {b.status} &mdash; {b.number_of_people} pax
              <button className="btn-delete" onClick={async () => {
                if (!window.confirm(`Delete booking for ${b.title}?`)) return;
                const res = await fetch(`${API_URL}/api/bookings/${b.id}`, {
                  method: 'DELETE',
                  headers: authHeader(),
                });
                const result = await res.json();
                if (!res.ok) {
                  setError(result.message || 'Delete failed');
                  return;
                }
                setUpMsg(result.message || 'Booking deleted');
                fetchProfile();
              }}>Delete</button>
            </li>
          ))}
        </ul>
      )}

      <h3>Photos</h3>
      {data.photos.length === 0 ? <p>No photos yet.</p> : (
        <div className="grid">{data.photos.map((p) => <div key={p.id} className="card"><img src={p.image_url} alt={p.caption || p.id} /><p>{p.caption}</p></div>)}</div>
      )}

      <h3>Upload a Photo</h3>
      <form onSubmit={uploadPhoto} className="form">
        <input type="text" placeholder="Image URL" value={photoForm.imageUrl} onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })} required />
        <input type="text" placeholder="Caption" value={photoForm.caption} onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })} />
        <select value={photoForm.tripId} onChange={(e) => setPhotoForm({ ...photoForm, tripId: e.target.value })}>
          <option value="">Select Trip (optional)</option>
          {data.trips.map((b) => <option key={b.trip_id ?? b.id} value={b.trip_id ?? b.id}>{b.title}</option>)}
        </select>
        <button type="submit">Upload</button>
      </form>
      {upMsg && <p>{upMsg}</p>}
    </div>
  );
}

function logout() {
  localStorage.removeItem('rarovoyage_token');
  localStorage.removeItem('rarovoyage_user');
  window.location.href = '/login';
}

function App() {
  const user = localStorage.getItem('rarovoyage_user') ? JSON.parse(localStorage.getItem('rarovoyage_user')) : null;

  return (
    <BrowserRouter>
      <header className="nav">
        <NavLink className="logo" to="/trips">RaroVoyage</NavLink>
        <nav>
          <NavLink to="/trips">Trips</NavLink>
          {user ? <NavLink to="/profile">👤 {user.name}</NavLink> : null}
          {user ? <button className="btn-link" onClick={logout}>Logout</button> : null}
          {!user && <NavLink to="/login">Login</NavLink>}
          {!user && <NavLink to="/register">Register</NavLink>}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Trips />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:id" element={<TripDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;

