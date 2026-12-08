import { createContext, useContext, useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token'));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('medislot_user') || 'null'));
  const role = user?.role || null;

  const request = async (path, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || 'Request failed');
      error.status = response.status;
      throw error;
    }
    return data;
  };

  useEffect(() => {
    if (token) localStorage.setItem('medislot_token', token);
    else localStorage.removeItem('medislot_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('medislot_user', JSON.stringify(user));
    else localStorage.removeItem('medislot_user');
  }, [user]);

  const login = async (email, password) => {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setToken(data.token); setUser(data.user); return data.user;
  };

  const register = async (name, email, password, phone) => {
    const data = await request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, phone }) });
    setToken(data.token); setUser(data.user); return data.user;
  };

  const logout = () => { setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ API, user, token, role, login, logout, register, request }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
