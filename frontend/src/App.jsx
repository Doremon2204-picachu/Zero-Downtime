import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from './config';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';

export default function App() {
  const [tab, setTab] = useState('login');
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    axios
      .get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (!cancelled) setUser(res.data.user);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem('token');
          setToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleAuthSuccess({ token: newToken, user: newUser }) {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  }

  return (
    <main className="app-shell">
      <section className="card">
        <header className="header">
          <h1>DevProfile</h1>
          <p>Lesson 10 &amp; 11 — Full-Stack Auth, Avatars &amp; CI/CD</p>
        </header>

        {checkingAuth ? (
          <p role="status" className="status-text">
            Loading your session...
          </p>
        ) : user ? (
          <Profile
            user={user}
            token={token}
            onUserUpdated={setUser}
            onLogout={handleLogout}
          />
        ) : (
          <>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
                onClick={() => setTab('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`tab-btn ${tab === 'register' ? 'active' : ''}`}
                onClick={() => setTab('register')}
              >
                Register
              </button>
            </div>

            {tab === 'login' ? (
              <Login onAuthSuccess={handleAuthSuccess} />
            ) : (
              <Register onAuthSuccess={handleAuthSuccess} />
            )}
          </>
        )}
      </section>
    </main>
  );
}
