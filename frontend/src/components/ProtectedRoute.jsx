import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { token, role: authRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && authRole !== role) {
    return <Navigate to={authRole === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }
  return children;
}
