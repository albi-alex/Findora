import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ItemsFeed from './pages/ItemsFeed';
import UploadItem from './pages/UploadItem';
import ItemDetails from './pages/ItemDetails';
import AdminDashboard from './pages/admin/AdminDashboard';
import { useStore } from './store/store';
import { useEffect } from 'react';
import api from './api/api';

function App() {
  const token = useStore((state) => state.token);
  const setNotifications = useStore((state) => state.setNotifications);

  useEffect(() => {
    if (token) {
      // Fetch notifications
      const fetchNotifications = async () => {
        try {
          const res = await api.get('/notifications/');
          setNotifications(res.data);
        } catch (error) {
          console.error('Failed to load notifications', error);
        }
      };
      // For simplicity, poll every 30 seconds
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [token, setNotifications]);

  return (
    <Router>
      <Navbar />
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items" element={<ItemsFeed />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadItem />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
