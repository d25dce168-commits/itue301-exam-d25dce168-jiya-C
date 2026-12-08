import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav className="navbar">
      <Link className="brand" to="/">MediSlot</Link>
      <div className="nav-actions">
        {user ? (
          <>
            {user.role === 'patient' && <><Link to="/book">Book</Link><Link to="/appointments">Appointments</Link></>}
            {user.role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
            <span className="user-name">{user.name}</span>
            <button className="button ghost" onClick={logout}>Log out</button>
          </>
        ) : <Link className="button" to="/login">Log in</Link>}
      </div>
    </nav>
  );
}
