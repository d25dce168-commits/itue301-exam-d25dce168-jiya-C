export default function AppointmentCard({ appointment, onCancel, onAdvance, doctorView = false }) {
  const person = doctorView ? appointment.patient : appointment.doctor;
  return (
    <article className="appointment-card">
      <div>
        <p className="eyebrow">{new Date(appointment.date).toLocaleDateString()}</p>
        <h3>{person?.name || 'Unknown'}</h3>
        <p>{person?.specialization || person?.email || ''}</p>
      </div>
      <div className="appointment-meta">
        <strong>{appointment.slot}</strong>
        <span className={`status ${appointment.status}`}>{appointment.status}</span>
      </div>
      <div className="card-actions">
        {!doctorView && ['pending', 'confirmed'].includes(appointment.status) && (
          <button className="button danger" onClick={() => onCancel(appointment._id)}>Cancel</button>
        )}
        {doctorView && ['pending', 'confirmed'].includes(appointment.status) && (
          <button className="button" onClick={() => onAdvance(appointment._id, appointment.status === 'pending' ? 'confirmed' : 'completed')}>
            {appointment.status === 'pending' ? 'Confirm' : 'Complete'}
          </button>
        )}
      </div>
    </article>
  );
}
