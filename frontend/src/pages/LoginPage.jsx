import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true); setError('');
    try {
      const account = mode === 'login' ? await login(form.email, form.password) : await register(form.name, form.email, form.password, form.phone);
      navigate(account.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <p className="eyebrow">MediSlot</p>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h1>
        <div className="segmented">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log in</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && <><label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Phone<input pattern="[0-9]{10}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></label></>}
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          {error && <p className="error">{error}</p>}
          <button className="button primary" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </section>
    </main>
  );
}
