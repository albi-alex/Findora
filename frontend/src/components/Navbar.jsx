import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/store';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import api from '../api/api';

const Navbar = () => {
  const { user, token, logout, notifications, setNotifications } = useStore();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadCount = notifications.filter(n => !n.read_status).length;

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? {...n, read_status: true} : n));
    } catch(e) {}
  };

  return (
    <nav className="navbar glass-panel" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none', background: 'var(--glass-bg)' }}>
      <div className="container navbar-content">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
            F
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: '700', fontFamily: 'Outfit' }}>Findora</span>
        </Link>
        
        <div className="nav-links">
          <Link to="/items" className="nav-link">Feed</Link>
          
          {user ? (
            <>
              <Link to="/upload" className="nav-link">Upload Item</Link>
              {user.role === 'admin' ? (
                <Link to="/admin" className="nav-link" style={{ color: 'var(--secondary-color)' }}>Admin Panel</Link>
              ) : (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}
              
              <div style={{ position: 'relative' }}>
                <button onClick={() => setShowNotifications(!showNotifications)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', position: 'relative' }}>
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: 'white', fontSize: '0.6rem', padding: '0.1rem 0.3rem', borderRadius: '10px' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="glass-panel" style={{ position: 'absolute', top: '100%', right: 0, width: '300px', padding: '1rem', marginTop: '1rem', zIndex: 100 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ margin: 0 }}>Notifications</h3>
                      <button onClick={() => setShowNotifications(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                    </div>
                    {notifications.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)' }}>No notifications</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                        {notifications.map(n => (
                          <div key={n.id} onClick={() => markRead(n.id)} style={{ padding: '0.75rem', background: n.read_status ? 'transparent' : 'rgba(99, 102, 241, 0.1)', borderLeft: n.read_status ? 'none' : '3px solid var(--primary-color)', cursor: 'pointer', borderRadius: '4px' }}>
                            <p style={{ fontSize: '0.85rem' }}>{n.message}</p>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(n.timestamp).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
