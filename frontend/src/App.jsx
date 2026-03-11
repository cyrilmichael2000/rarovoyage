import React, { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [status, setStatus] = useState('Loading...');
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => setStatus(`${data.service} status: ${data.status}`))
      .catch(() => setStatus('Backend unreachable'));

    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => setTrips(data))
      .catch(() => setTrips([]));
  }, []);

  return (
    <div className="App">
      <h1>RaroVoyage</h1>
      <p>{status}</p>
      <h2>Trips from backend</h2>
      {trips.length === 0 ? (
        <p>No trips available yet.</p>
      ) : (
        <ul>
          {trips.map((trip) => (
            <li key={trip.id}>
              {trip.title} - {trip.location} - €{trip.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
