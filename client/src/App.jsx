import { Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getToken, setToken, api } from './apiClient';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import Dashboard from './pages/Dashboard';
import PersonDetail from './pages/PersonDetail';
import GraphPage from './pages/GraphPage';
import OriginsStats from './pages/OriginsStats';

export default function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (getToken()) {
      api('/api/v1/auth/me').then(setUser).catch(() => setToken(null));
    }
  }, []);

  function handleLogout() {
    setToken(null);
    setUser(null);
    navigate('/login');
  }

  async function handleDeleteAccount() {
    if (!confirm('Are you sure you want to delete your account? This will permanently remove your login credentials. Family data will remain.')) return;
    try {
      await api('/api/v1/auth/delete', { method: 'DELETE' });
      handleLogout();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  }

  async function handleDeleteFamily() {
    if (!confirm('☢️ NUCLEAR OPTION: Are you sure you want to delete ALL family data? This will permanently remove all people, relationships, and users in your family. You will be logged out.')) return;
    try {
      await api('/api/v1/families/me', { method: 'DELETE' });
      handleLogout();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  }

  if (!getToken()) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
        <Route path="/register" element={<RegisterPage onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-logo">Family Tree</div>
        <nav className="sidebar-nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            <span>📋</span> Dashboard
          </Link>
          <Link to="/graph" className={location.pathname === '/graph' ? 'active' : ''}>
            <span>🌳</span> Family Tree
          </Link>
          <Link to="/origins" className={location.pathname === '/origins' ? 'active' : ''}>
            <span>📊</span> Origins Analysis
          </Link>
        </nav>
        <div className="sidebar-footer">
          {user && (
            <div className="user-info">
              <strong>{user.email || 'User'}</strong><br />
              <span className="badge badge-purple">{user.role}</span>
            </div>
          )}
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
          <button
            onClick={handleDeleteAccount}
            className="logout-btn"
            style={{
              marginTop: '0.5rem',
              color: '#ef4444',
              fontSize: '0.75rem',
              background: 'transparent',
              border: '1px solid rgba(239, 68, 68, 0.2)'
            }}
          >
            🗑️ Delete Account
          </button>
          {user?.role === 'ADMIN' && (
            <button
              onClick={handleDeleteFamily}
              className="logout-btn"
              style={{
                marginTop: '0.5rem',
                color: '#dc2626',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                background: 'rgba(220, 38, 38, 0.1)',
                border: '1px solid rgba(220, 38, 38, 0.3)'
              }}
            >
              ☢️ Delete Family Data
            </button>
          )}
        </div>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/people/:id" element={<PersonDetail user={user} />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/origins" element={<OriginsStats />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
