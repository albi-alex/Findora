import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { Search, Filter, MapPin, Tag, Calendar } from 'lucide-react';
import { useStore } from '../store/store';

const ItemsFeed = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = useStore((state) => state.token);
  
  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      let url = '/items/?';
      if (search) url += `q=${search}&`;
      if (category) url += `category=${category}&`;
      if (location) url += `location=${location}`;
      
      const res = await api.get(url);
      setItems(res.data);
    } catch (error) {
      console.error('Failed to fetch items', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, category, location]); // Auto fetch when filters change

  const renderBadge = (status) => {
    if (status === 'lost') return <span className="badge badge-lost">Lost</span>;
    if (status === 'found') return <span className="badge badge-found">Found</span>;
    if (status === 'claimed') return <span className="badge badge-claimed">Claimed</span>;
    return null;
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="title" style={{ margin: 0 }}>Item Feed</h1>
        {token ? (
          <Link to="/upload" className="btn btn-primary">Report Item</Link>
        ) : (
          <Link to="/login" className="btn btn-primary">Login to Report</Link>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 250px', position: 'relative' }}>
          <Search style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
          <input 
            type="text" 
            className="input" 
            placeholder="Search items..." 
            style={{ paddingLeft: '2.5rem', margin: 0 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div style={{ flex: '1 1 200px' }}>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} style={{ margin: 0 }}>
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="ID Cards">ID Cards</option>
            <option value="Bags">Bags</option>
            <option value="Accessories">Accessories</option>
            <option value="Other">Other</option>
          </select>
        </div>
        
        <div style={{ flex: '1 1 200px' }}>
          <select className="input" value={location} onChange={(e) => setLocation(e.target.value)} style={{ margin: 0 }}>
            <option value="">All Locations</option>
            <option value="Library">Library</option>
            <option value="Canteen">Canteen</option>
            <option value="Lab">Lab</option>
            <option value="Bus">Bus</option>
            <option value="Classroom">Classroom</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading items...</div>
      ) : items.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Tag size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem auto' }} />
          <h3>No items found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters or report a new item.</p>
        </div>
      ) : (
        <div className="card-grid">
          {items.map(item => (
            <Link to={`/items/${item.id}`} key={item.id} className="item-card glass-panel" style={{ padding: 0 }}>
              <div className="item-image-wrapper">
                {item.image ? (
                  <img src={`http://localhost:8000${item.image}`} alt={item.name} className="item-image" />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-hover)', color: 'var(--text-muted)' }}>
                    No Image
                  </div>
                )}
                <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                  {renderBadge(item.status)}
                </div>
              </div>
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{item.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.description}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={14} /> {item.location}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Tag size={14} /> {item.category}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={14} /> {new Date(item.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemsFeed;
