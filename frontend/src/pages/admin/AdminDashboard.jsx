import { useState, useEffect } from 'react';
import api from '../../api/api';
import { useStore } from '../../store/store';
import { ShieldCheck, XCircle, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useStore(state => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchClaims = async () => {
      try {
        const res = await api.get('/admin/claims');
        setClaims(res.data);
      } catch (err) {
        console.error('Failed to load claims', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClaims();
  }, [user, navigate]);

  const handleAction = async (claimId, action) => {
    try {
      await api.put(`/admin/claims/${claimId}?status=${action}`);
      setClaims(claims.map(c => c.id === claimId ? { ...c, status: action } : c));
    } catch (err) {
      alert(`Failed to ${action} claim`);
    }
  };

  const flagUser = async (userId) => {
    if(window.confirm('Are you sure you want to flag this user for suspicious activity?')) {
      try {
        await api.post(`/admin/users/${userId}/flag`);
        alert('User flagged successfully');
      } catch (err) {
        alert('Failed to flag user');
      }
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading Admin Panel...</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Admin Control Panel</h1>
          <p className="subtitle">Review claims and AI verification scores</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>Pending Claims Review</h2>
        
        {claims.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No claims in the system.</p>
        ) : (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {claims.map(claim => (
              <div key={claim.id} style={{ background: 'var(--surface)', border: `1px solid ${claim.status === 'pending' ? 'var(--primary-color)' : 'var(--border)'}`, borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}><Link to={`/items/${claim.item_id}`}>View Target Item</Link></h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Claim by User ID: {claim.user_id}</p>
                    <button onClick={() => flagUser(claim.user_id)} style={{ background: 'transparent', border: 'none', color: 'var(--warning)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}>
                      <AlertTriangle size={14} /> Flag User for Suspicious Activity
                    </button>
                  </div>
                  <span className={`badge badge-${claim.status === 'pending' ? 'lost' : claim.status === 'approved' ? 'found' : 'claimed'}`} style={{ fontSize: '0.9rem' }}>
                    {claim.status.toUpperCase()}
                  </span>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontWeight: '500', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Claimant Proof</p>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>{claim.proof_text}</p>
                  {claim.proof_image && (
                    <div style={{ marginTop: '1rem' }}>
                      <a href={`http://localhost:8000${claim.proof_image}`} target="_blank" rel="noreferrer" style={{ color: 'var(--secondary-color)', fontSize: '0.85rem' }}>View Attached Proof Image</a>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>AI Verification Score</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: claim.ai_score > 70 ? 'var(--success)' : claim.ai_score > 40 ? 'var(--warning)' : 'var(--danger)' }}>
                        {claim.ai_score.toFixed(1)}%
                      </span>
                    </div>
                    <div className="progress-container">
                      <div className="progress-bar" style={{ width: `${claim.ai_score}%`, background: claim.ai_score > 70 ? 'var(--success)' : claim.ai_score > 40 ? 'var(--warning)' : 'var(--danger)' }}></div>
                    </div>
                  </div>

                  {claim.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleAction(claim.id, 'rejected')} className="btn btn-danger" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <XCircle size={18} /> Reject
                      </button>
                      <button onClick={() => handleAction(claim.id, 'approved')} className="btn btn-success" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck size={18} /> Approve
                      </button>
                    </div>
                  )}
                </div>
                
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
