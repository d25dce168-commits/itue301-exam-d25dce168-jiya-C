import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const today = () => new Date().toISOString().slice(0, 10);
const allowedSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { request } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(today());
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState('');

  useEffect(() => {
    request('/doctors')
      .then((data) => setDoctors(data.doctors || data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  const payableFee = selectedDoctor
    ? (visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : 0;

  const book = async (event) => {
    event.preventDefault();
    setLoading(true); setError(''); setAppointmentNo('');
    try {
      const data = await request('/appointments', {
        method: 'POST',
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      setAppointmentNo(data.appointment?.appointmentNo || data.appointmentNo);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <header className="page-header"><div><p className="eyebrow">New visit</p><h1>Book an appointment</h1></div></header>
      {loading && <p className="loading">Loading doctors...</p>}
      {error && <p className="error">{error}</p>}
      {appointmentNo && <p className="success">Appointment booked: {appointmentNo}</p>}
      <form className="booking-grid" onSubmit={book}>
        <label>Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>{doctor.name} - {doctor.specialization}{!doctor.isAvailable ? ' (Unavailable)' : ''}</option>)}
          </select>
        </label>
        <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
            <option value="">Select time</option>
            {allowedSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
        <strong className="payable">Payable fee: ₹{payableFee}</strong>
        <button className="button primary" disabled={!doctorId || !timeSlot || loading}>Confirm booking</button>
      </form>
    </main>
  );
}
