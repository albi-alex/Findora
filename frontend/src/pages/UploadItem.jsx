import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { Upload, Image as ImageIcon } from 'lucide-react';

const UploadItem = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    location: 'Library',
    status: 'lost',
    date: new Date().toISOString().split('T')[0]
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });
    
    if (image) {
      data.append('image', image);
    }

    try {
      await api.post('/items/', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/items');
      }, 2500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="title">Report an Item</h1>
        <p className="subtitle">Did you lose something or find something? Let the campus know.</p>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(239,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--success)' }}>
          Your response has been submitted successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          
          <div className="input-group" style={{ gridColumn: 'span 2' }}>
            <label>I have...</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '1rem', background: formData.status === 'lost' ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface)', border: `1px solid ${formData.status === 'lost' ? 'var(--danger)' : 'var(--border)'}`, borderRadius: '8px', flex: 1 }}>
                <input type="radio" name="status" value="lost" checked={formData.status === 'lost'} onChange={handleInputChange} style={{ display: 'none' }} />
                <span style={{ color: formData.status === 'lost' ? 'var(--danger)' : 'white', fontWeight: formData.status === 'lost' ? '600' : '400' }}>Lost an Item</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '1rem', background: formData.status === 'found' ? 'rgba(16, 185, 129, 0.1)' : 'var(--surface)', border: `1px solid ${formData.status === 'found' ? 'var(--success)' : 'var(--border)'}`, borderRadius: '8px', flex: 1 }}>
                <input type="radio" name="status" value="found" checked={formData.status === 'found'} onChange={handleInputChange} style={{ display: 'none' }} />
                <span style={{ color: formData.status === 'found' ? 'var(--success)' : 'white', fontWeight: formData.status === 'found' ? '600' : '400' }}>Found an Item</span>
              </label>
            </div>
          </div>

          <div className="input-group">
            <label>Item Name</label>
            <input type="text" name="name" className="input" placeholder="e.g., Blue Backpack, iPhone 13" value={formData.name} onChange={handleInputChange} required />
          </div>

          <div className="input-group">
            <label>Category</label>
            <select name="category" className="input" value={formData.category} onChange={handleInputChange}>
              <option value="Electronics">Electronics</option>
              <option value="ID Cards">ID Cards</option>
              <option value="Bags">Bags</option>
              <option value="Accessories">Accessories</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="input-group" style={{ gridColumn: 'span 2' }}>
            <label>Detailed Description</label>
            <textarea name="description" className="input" placeholder="Please provide color, brand, distinct marks..." style={{ minHeight: '120px', resize: 'vertical' }} value={formData.description} onChange={handleInputChange} required></textarea>
          </div>

          <div className="input-group">
            <label>Location (Lost/Found)</label>
            <select name="location" className="input" value={formData.location} onChange={handleInputChange}>
              <option value="Library">Library</option>
              <option value="Canteen">Canteen</option>
              <option value="Lab">Lab</option>
              <option value="Bus">Bus</option>
              <option value="Classroom">Classroom</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="input-group">
            <label>Date (Lost/Found)</label>
            <input type="date" name="date" className="input" value={formData.date} onChange={handleInputChange} required />
          </div>

          <div className="input-group" style={{ gridColumn: 'span 2' }}>
            <label>Upload Image (Optional)</label>
            <div style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '2rem', textAlign: 'center', position: 'relative', background: 'var(--surface)' }}>
              {preview ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img src={preview} alt="Preview" style={{ maxHeight: '200px', borderRadius: '8px', marginBottom: '1rem' }} />
                  <button type="button" onClick={() => { setImage(null); setPreview(null); }} className="btn btn-secondary btn-sm">Remove Image</button>
                </div>
              ) : (
                <>
                  <ImageIcon size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem auto' }} />
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Drag and drop an image, or click to browse</p>
                  <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                    <Upload size={18} style={{ marginRight: '0.5rem' }} /> Browse Files
                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                  </label>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadItem;
