import { useEffect, useState } from 'react';

const STORAGE_KEY = 'auth-user';

// Simulated default user (used by "Continue as Alex Carter")
export const DEFAULT_USER = {
  name: 'Alex Carter',
  email: 'alex@skillgapai.com',
  initials: 'AC',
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
    // Accept either a full user object or { email, name }
    const initials =
      payload.initials ||
      (payload.name || payload.email || 'U')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('');

    const nextUser = {
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      initials,
    };
    setUser(nextUser);
    return nextUser;
  };

  const logout = () => setUser(null);

  const isAuthenticated = Boolean(user);

  return { user, login, logout, isAuthenticated };
}