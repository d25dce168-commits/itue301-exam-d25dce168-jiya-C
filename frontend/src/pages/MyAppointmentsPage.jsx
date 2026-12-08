import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { request } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { setAppointments(await request('/appointments/my')); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  const cancel = async (id) => {
    try { await request(`/appointments/${id}/cancel`, { method: 'PATCH' }); await load(); }
    catch (err) { setError(err.message); }
  };
  const visible = filter === 'all' ? appointments : appointments.filter((item) => item.status === filter);

  return (
    <main className="page">
      <header className="page-header"><div><p className="eyebrow">Schedule</p><h1>My appointments</h1></div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter appointments">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </header>
      {loading && <p className="loading">Loading appointments...</p>}
      {error && <p className="error">{error}</p>}
      <div className="appointment-list">
        {visible.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={cancel} />)}
        {!loading && !visible.length && <p className="empty">No appointments match this view.</p>}
      </div>
    </main>
  );
}
