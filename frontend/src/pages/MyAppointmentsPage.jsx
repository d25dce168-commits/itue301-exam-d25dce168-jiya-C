import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { request, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await request('/appointments/my');
        if (!ignore) setAppointments(data.appointments || data || []);
      } catch (err) {
        if (err.status === 401 || err.message.toLowerCase().includes('expired') || err.message.toLowerCase().includes('authentication')) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) setError('Unable to load your appointments. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => { ignore = true; };
  }, []);

  const cancel = async (appointmentNo) => {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) return;
    try {
      const data = await request(`/appointments/${appointment._id}/cancel`, { method: 'PATCH' });
      const updated = data.appointment || data;
      setAppointments((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (err) {
      setError(err.message);
    }
  };

  const visible = appointments.filter((appointment) =>
    (statusFilter === 'All' || appointment.status === statusFilter) &&
    (typeFilter === 'All' || appointment.visitType === typeFilter)
  );

  return (
    <main className="page">
      <header className="page-header">
        <div><p className="eyebrow">Schedule</p><h1>My appointments</h1></div>
        <div className="filters">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by visit type">
            {['All', 'in-person', 'video'].map((type) => <option key={type}>{type}</option>)}
          </select>
        </div>
      </header>
      {loading && <p className="loading">Loading appointments...</p>}
      {error && <p className="error">{error}</p>}
      <div className="appointment-list">
        {visible.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name || 'Doctor'}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={cancel}
          />
        ))}
        {!loading && !visible.length && <p className="empty">No appointments match this view.</p>}
      </div>
    </main>
  );
}
