import { useState, useEffect } from 'react';
import api from '../api/api';
import { useStore } from '../store/store';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useStore(state => state.user);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itemsRes, claimsRes] = await Promise.all([
          api.get('/items/user/me'),
          api.get('/claims/user/me')
        ]);
        setMyItems(itemsRes.data);
        setMyClaims(claimsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading Dashboard...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="title" style={{ fontSize: '2.5rem' }}>Welcome, {user?.name}</h1>
        <p className="subtitle">Manage your reported items and claims</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* My Reported Items */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            My Reported Items
            <Link to="/upload" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Report New</Link>
          </h2>
          
          {myItems.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>You haven't reported any items yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myItems.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--primary-color)' }}><Link to={`/items/${item.id}`}>{item.name}</Link></h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>{new Date(item.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className={`badge badge-${item.status}`}>{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Claims */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>My Claims</h2>
          
          {myClaims.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>You haven't made any claims yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myClaims.map(claim => (
                <div key={claim.id} style={{ padding: '1rem', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h4 style={{ margin: 0 }}><Link to={`/items/${claim.item_id}`}>Item Reference</Link></h4>
                    <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: '4px', background: claim.status === 'pending' ? 'var(--warning)' : claim.status === 'approved' ? 'var(--success)' : 'var(--danger)', color: 'white' }}>
                      {claim.status.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0' }}>AI Match Score: <strong style={{ color: 'var(--primary-color)' }}>{claim.ai_score.toFixed(1)}%</strong></p>
                  
                  <div className="progress-container">
                    <div className="progress-bar" style={{ width: `${claim.ai_score}%`, background: claim.ai_score > 60 ? 'var(--success)' : claim.ai_score > 30 ? 'var(--warning)' : 'var(--danger)' }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
