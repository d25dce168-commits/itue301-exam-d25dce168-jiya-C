import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return (
    <>
      <NavBar />
      <Suspense fallback={<main className="page"><p className="loading">Loading panel...</p></main>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute role="patient"><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute role="patient"><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorPanel /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
