import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const today = () => new Date().toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const { request } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { request('/doctors').then(setDoctors).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);

  useEffect(() => {
    if (!doctorId || !date) { setSlots([]); return; }
    setLoading(true); setError('');
    request(`/doctors/${doctorId}/slots?date=${date}`)
      .then((data) => setSlots(data.availableSlots || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [doctorId, date]);

  const book = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try {
      await request('/appointments', { method: 'POST', body: JSON.stringify({ doctorId, date, slot, reason }) });
      navigate('/appointments');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <main className="page">
      <header className="page-header"><div><p className="eyebrow">New visit</p><h1>Book an appointment</h1></div></header>
      {loading && <p className="loading">Loading...</p>}
      {error && <p className="error">{error}</p>}
      <form className="booking-grid" onSubmit={book}>
        <label>Doctor
          <select value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setSlot(''); }} required>
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => <option key={doctor._id} value={doctor._id} disabled={!doctor.available}>{doctor.name} - {doctor.specialization}{!doctor.available ? ' (Unavailable)' : ''}</option>)}
          </select>
        </label>
        <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <fieldset className="slot-field"><legend>Available time</legend>
          <div className="slot-grid">
            {slots.map((time) => <button type="button" key={time} className={slot === time ? 'slot active' : 'slot'} onClick={() => setSlot(time)}>{time}</button>)}
            {!slots.length && <p className="muted">No available slots for this date.</p>}
          </div>
        </fieldset>
        <label className="reason">Reason<textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} placeholder="Optional" /></label>
        <button className="button primary" disabled={!doctorId || !slot || loading}>Confirm booking</button>
      </form>
    </main>
  );
}
