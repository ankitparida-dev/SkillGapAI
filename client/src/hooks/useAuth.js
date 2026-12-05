import { createContext, createElement, useContext, useState } from 'react';

const STORAGE_KEY = 'auth-user';
const AuthContext = createContext(null);

function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return getStoredUser();
  });

  const login = (payload) => {
    const email = payload.email || '';
    const name = payload.name || email.split('@')[0] || 'User';
    const initials =
      payload.initials ||
      (name || email || 'U')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('');

    const nextUser = {
      id: payload.id || payload._id,
      name,
      email,
      role: payload.role === 'admin' ? 'admin' : 'user',
      initials,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('token');
    setUser(null);
  };

  const isAuthenticated = Boolean(user);

  return createElement(
    AuthContext.Provider,
    { value: { user, login, logout, isAuthenticated } },
    children
  );
}

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}