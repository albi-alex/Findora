import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { MapPin, Tag, Calendar, User, ShieldAlert } from 'lucide-react';
import { useStore } from '../store/store';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const currentUser = useStore(state => state.user);
  
  // Claim state
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [proofText, setProofText] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const claimFormRef = useRef(null);

  useEffect(() => {
    if (showClaimForm && claimFormRef.current) {
      claimFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showClaimForm]);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await api.get(`/items/${id}`);
        setItem(res.data);
      } catch (error) {
        console.error('Failed to load item', error);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const submitClaim = async (e) => {
    e.preventDefault();
    setSubmittingClaim(true);
    
    const formData = new FormData();
    formData.append('item_id', id);
    formData.append('proof_text', proofText);
    if (proofImage) {
      formData.append('proof_image', proofImage);
    }

    try {
      await api.post('/claims/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Claim submitted successfully. Pending admin review.');
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to submit claim');
      setSubmittingClaim(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading...</div>;
  if (!item) return <div style={{ textAlign: 'center', padding: '4rem' }}>Item not found</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem' }}>&larr; Back to Feed</button>
      
      <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr', gap: '2rem', padding: '2rem' }}>
        
        {/* Left Col - Image */}
        <div style={{ borderRadius: '12px', overflow: 'hidden', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
          {item.image ? (
            <img src={`http://localhost:8000${item.image}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No Image Provided</div>
          )}
        </div>

        {/* Right Col - Details */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <h1 style={{ fontSize: '2.5rem', margin: 0, fontFamily: 'Outfit' }}>{item.name}</h1>
            {item.status === 'lost' && <span className="badge badge-lost" style={{ fontSize: '1rem' }}>Lost</span>}
            {item.status === 'found' && <span className="badge badge-found" style={{ fontSize: '1rem' }}>Found</span>}
            {item.status === 'claimed' && <span className="badge badge-claimed" style={{ fontSize: '1rem' }}>Claimed</span>}
          </div>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
            {item.description}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'var(--surface-hover)', padding: '0.5rem', borderRadius: '8px', color: 'var(--primary-color)' }}>
                <MapPin size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Location</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{item.location}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'var(--surface-hover)', padding: '0.5rem', borderRadius: '8px', color: 'var(--primary-color)' }}>
                <Tag size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Category</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{item.category}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'var(--surface-hover)', padding: '0.5rem', borderRadius: '8px', color: 'var(--primary-color)' }}>
                <Calendar size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Date</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{new Date(item.date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {currentUser && currentUser.id !== item.user_id && item.status !== 'claimed' && (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              {item.status === 'found' ? (
                <>
                  <button onClick={() => setShowClaimForm(!showClaimForm)} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1.1rem' }}>
                    Claim This Item
                  </button>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldAlert size={16} /> AI Verification Required
                  </span>
                </>
              ) : null}
            </div>
          )}

          {currentUser && currentUser.id === item.user_id && (
            <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', color: 'white', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.3)', display: 'inline-block' }}>
              <strong>You reported this item.</strong><br/>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>You cannot submit a claim for an item you uploaded yourself. Log into a different account to test the claim feature!</span>
            </div>
          )}
          {currentUser && currentUser.role === 'admin' && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
              <button 
                onClick={async () => {
                  if (window.confirm('Admin Action: Are you sure you want to permanently delete this item from the database?')) {
                    try {
                      await api.delete(`/admin/items/${item.id}`);
                      alert('Item removed successfully');
                      navigate('/items');
                    } catch (e) {
                      alert('Failed to delete item');
                    }
                  }
                }}
                className="btn" 
                style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.75rem 1.5rem', width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                Admin: Delete This Item
              </button>
            </div>
          )}
        </div>
      </div>

      {showClaimForm && (
        <div ref={claimFormRef} className="glass-panel animate-slide-up" style={{ marginTop: '2rem', padding: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Claim Item</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            To claim this item, please provide a detailed description that proves it belongs to you. Our AI system will compare your proof against the original hidden description for verification.
          </p>

          <form onSubmit={submitClaim}>
            <div className="input-group">
              <label>Provide Evidence / Description</label>
              <textarea 
                className="input" 
                rows={5} 
                placeholder="Mention specific serial numbers, scratches, hidden contents, passwords..."
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                required
              />
            </div>
            
            <div className="input-group">
              <label>Upload Photo Proof (Optional receipt, past photo, etc.)</label>
              <input type="file" className="input" onChange={(e) => setProofImage(e.target.files[0])} accept="image/*" />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submittingClaim}>
              {submittingClaim ? 'Submitting...' : 'Submit Claim'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;
