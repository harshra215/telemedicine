import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const API = process.env.REACT_APP_API_URL ||
  (window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : `http://${window.location.hostname}:5000/api`);

// sessionStorage keeps each browser tab completely independent.
// Doctor tab on port 3000 and Patient tab on port 3001 never share tokens.
const store = window.sessionStorage;

export function AppProvider({ children }) {
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(store.getItem('token'));
  const [loading, setLoading]         = useState(true);
  const [toasts, setToasts]           = useState([]);
  const [notifications, setNotifs]    = useState([]);
  const [currentPage, setCurrentPage] = useState('home');
  const [videoRoomData, setVideoRoom] = useState(null);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const removeToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  const authFetch = useCallback(async (url, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API}${url}`, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  }, [token]);

  const login = async (email, password) => {
    const data = await authFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    store.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    addToast(`Welcome back, ${data.user.name.split(' ')[0]}!`, 'success');
    return data.user;
  };

  const register = async (formData) => {
    const data = await authFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    store.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    addToast(`Welcome to DocConnect, ${data.user.name.split(' ')[0]}!`, 'success');
    return data.user;
  };

  const logout = () => {
    store.removeItem('token');
    setToken(null);
    setUser(null);
    setCurrentPage('select-role');
    addToast('Logged out successfully', 'info');
  };

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const data = await authFetch('/notifications');
      setNotifs(data);
    } catch {}
  }, [token, authFetch]);

  const markNotificationsRead = async () => {
    try {
      await authFetch('/notifications/read', { method: 'PUT' });
      setNotifs((n) => n.map((x) => ({ ...x, read: true })));
    } catch {}
  };

  // Restore session on mount
  useEffect(() => {
    if (token) {
      authFetch('/auth/me')
        .then((u) => { setUser(u); setLoading(false); })
        .catch(() => { store.removeItem('token'); setToken(null); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, [token, authFetch]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navigate = (page, data = null) => {
    if (page === 'video') setVideoRoom(data);
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <AppContext.Provider value={{
      user, token, loading, toasts,
      notifications, unreadCount,
      currentPage, videoRoomData,
      login, register, logout, authFetch,
      addToast, removeToast,
      navigate, markNotificationsRead, fetchNotifications,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
