import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [reservationType, setReservationType] = useState('table');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { user } = useAuth();

  const fetchReservations = async () => {
    try {
      const res = await api.get('/reservations');
      setReservations(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reservations');
    }
  };

  useEffect(() => {
    if (user) {
      fetchReservations();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/reservations', {
        date,
        time,
        guests: Number(guests),
        reservationType,
        specialRequirements
      });
      setDate('');
      setTime('');
      setGuests(2);
      setSpecialRequirements('');
      setMessage('Reservation submitted');
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create reservation');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/reservations/${id}`, { status });
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update reservation');
    }
  };

  if (!user) {
    return <p style={{ padding: '1rem' }}>Please log in to manage reservations.</p>;
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Book a Table or Event</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '400px', marginBottom: '2rem' }}
      >
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        <input
          type="number"
          min="1"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          required
        />
        <select value={reservationType} onChange={(e) => setReservationType(e.target.value)}>
          <option value="table">Table</option>
          <option value="event">Private Event</option>
        </select>
        <input
          type="text"
          placeholder="Special requirements (optional)"
          value={specialRequirements}
          onChange={(e) => setSpecialRequirements(e.target.value)}
        />
        <button type="submit">Reserve</button>
      </form>

      <h2>{user.role === 'admin' ? 'All Reservations' : 'My Reservations'}</h2>
      {reservations.length === 0 ? (
        <p>No reservations found.</p>
      ) : (
        reservations.map((resv) => (
          <div
            key={resv._id}
            style={{ border: '1px solid #ccc', padding: '0.75rem', marginBottom: '0.75rem' }}
          >
            {user.role === 'admin' && resv.userId && (
              <p>Customer: {resv.userId.name} ({resv.userId.email})</p>
            )}
            <p>
              Date: {resv.date} at {resv.time} | Guests: {resv.guests} | Type: {resv.reservationType}
            </p>
            {resv.specialRequirements && <p>Notes: {resv.specialRequirements}</p>}
            <p>Status: {resv.status}</p>
            {user.role === 'admin' ? (
              <select
                value={resv.status}
                onChange={(e) => handleStatusChange(resv._id, e.target.value)}
              >
                <option value="pending">pending</option>
                <option value="confirmed">confirmed</option>
                <option value="cancelled">cancelled</option>
              </select>
            ) : (
              resv.status !== 'cancelled' && (
                <button onClick={() => handleStatusChange(resv._id, 'cancelled')}>
                  Cancel Reservation
                </button>
              )
            )}
          </div>
        ))
      )}
    </div>
  );
}