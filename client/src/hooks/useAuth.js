import { useEffect, useState } from 'react';

const STORAGE_KEY = 'auth-user';

export const DEFAULT_USER = {
  name: 'Alex Carter',
  email: 'alex@skillgapai.com',
  initials: 'AC',
  role: 'admin', // 👈 Added this just in case you use the quick login
};

export default function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = (payload) => {
    const initials =
      payload.initials ||
      (payload.name || payload.email || 'U')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('');

    const nextUser = {
      id: payload.id || payload._id,  // 👈 Save ID
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      role: payload.role || 'user',   // 🚨 THE FIX: Save the role!
      initials,
    };
    setUser(nextUser);
    return nextUser;
  };

  const logout = () => setUser(null);

  const isAuthenticated = Boolean(user);

  return { user, login, logout, isAuthenticated };
}