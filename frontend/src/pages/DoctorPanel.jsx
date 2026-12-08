import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function DoctorPanel() {
  const { request } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const query = new URLSearchParams();
      if (filter !== 'all') query.set('status', filter);
      if (date) query.set('date', date);
      setAppointments(await request(`/appointments/doctor${query.size ? `?${query}` : ''}`));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [filter, date]);

  const advance = async (id, status) => {
    try { await request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <main className="page">
      <header className="page-header"><div><p className="eyebrow">Clinical schedule</p><h1>Doctor panel</h1></div>
        <div className="filters"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /><select value={filter} onChange={(e) => setFilter(e.target.value)}>{['all','pending','confirmed','completed','cancelled'].map((value) => <option key={value}>{value}</option>)}</select></div>
      </header>
      {loading && <p className="loading">Loading appointments...</p>}
      {error && <p className="error">{error}</p>}
      <div className="appointment-list">
        {appointments.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onAdvance={advance} doctorView />)}
        {!loading && !appointments.length && <p className="empty">No appointments match this view.</p>}
      </div>
    </main>
  );
}
