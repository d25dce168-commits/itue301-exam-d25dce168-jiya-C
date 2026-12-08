const statusColors = {
  booked: { background: '#EAF1FF', color: '#175CD3' },
  'checked-in': { background: '#D7F4F2', color: '#087F73' },
  'in-consultation': { background: '#FFF1D6', color: '#B54708' },
  completed: { background: '#ECFDF3', color: '#027A48' },
  cancelled: { background: '#F2F4F7', color: '#667085' }
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formattedDate = new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

  return (
    <article className="appointment-card">
      <div>
        <p className="eyebrow">{appointmentNo}</p>
        <h3>{doctorName}</h3>
        <p>{formattedDate} · {timeSlot}</p>
      </div>
      <div className="appointment-meta">
        <strong>₹{fee}</strong>
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        <span className="status" style={statusColors[status]}>{status}</span>
      </div>
      {status === 'booked' && (
        <div className="card-actions">
          <button className="button danger" onClick={() => onCancel(appointmentNo)}>Cancel</button>
        </div>
      )}
    </article>
  );
}
