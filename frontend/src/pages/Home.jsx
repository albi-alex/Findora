import { Link } from 'react-router-dom';
import { Search, MapPin, ShieldCheck, Zap } from 'lucide-react';

const Home = () => {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '4rem', marginTop: '4rem' }}>
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)', borderRadius: '9999px', marginBottom: '1rem', fontWeight: '500' }}>
          AI-Powered Campus Lost & Found
        </div>
        <h1 className="title" style={{ fontSize: '4rem', lineHeight: '1.2' }}>Find what you lost.<br/>Return what you found.</h1>
        <p className="subtitle" style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
          Findora uses advanced AI text embeddings to automatically match lost items with found items across the campus. Secure, fast, and intelligent.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/items" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Browse Items</Link>
          <Link to="/register" className="btn btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Join Findora</Link>
        </div>
      </div>

      <div className="card-grid" style={{ marginTop: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Search size={24} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Smart Matching</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Our AI sentence transformers analyze item descriptions to automatically pair lost and found items.</p>
        </div>
        
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(236, 72, 153, 0.2)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <MapPin size={24} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Campus Tagging</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Predefined campus zones ensure you only search in the right places (Library, Canteen, Labs).</p>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <ShieldCheck size={24} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Verified Claims</h3>
          <p style={{ color: 'var(--text-secondary)' }}>AI analyzes your proof vs the item description, providing admins a confidence score to approve claims.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
