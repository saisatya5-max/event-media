import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // 🔥 Hook initialized for smooth transitions!

  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: '', description: '', category: 'Cultural' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/events/list');
      setEvents(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching event albums:", error);
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const eventPayload = {
        ...newEvent,
        createdBy: user?.id || '65f1a2b3c4d5e6f7a8b9c0d1'
      };
      await axios.post('http://localhost:5000/api/events', eventPayload);
      setShowModal(false);
      setNewEvent({ name: '', description: '', category: 'Cultural' });
      fetchEvents();
    } catch (error) {
      alert("Failed to create event album");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/auth');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Top Navigation Bar */}
      <nav style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
        <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>📸 EventMedia Vault</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ backgroundColor: 'rgba(255,255,255,0.15)', padding: '6px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: '500' }}>
            👤 {user?.name} ({user?.role})
          </span>
          <button onClick={handleLogout} style={{ backgroundColor: '#ef4444', border: 'none', color: 'white', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '28px', color: '#0f172a' }}>Active Event Albums</h2>
            <p style={{ margin: '4px 0 0 0', color: '#64748b' }}>Select an album to view or upload smart-tagged media</p>
          </div>
          {user?.role !== 'Viewer' && (
            <button onClick={() => setShowModal(true)} style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}>
              ➕ Create New Album
            </button>
          )}
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>Loading albums from the cloud...</p>
        ) : events.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '60px', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
            <p style={{ fontSize: '18px', color: '#64748b', margin: 0 }}>No event albums created yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {events.map((event) => (
              <div key={event._id} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ display: 'inline-block', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px', textTransform: 'uppercase' }}>
                    {event.category}
                  </span>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', color: '#1e293b' }}>{event.name}</h3>
                  <p style={{ margin: '0 0 20px 0', color: '#64748b', fontSize: '14px', lineHeight: '1.5' }}>{event.description}</p>
                </div>
                
                {/* 🔥 Redirection Button updated to send the live event ID and name across the route state! */}
                <button 
                  onClick={() => navigate('/gallery', { state: { eventId: event._id, eventName: event.name } })} 
                  style={{ width: '100%', backgroundColor: '#2563eb', border: 'none', color: 'white', padding: '10px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Open Gallery 🖼s️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* modal block unchanged for safety */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '12px', width: '100%', maxWidth: '450px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '22px' }}>Create Event Album</h3>
            <form onSubmit={handleCreateEvent}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>Album Name</label>
                <input type="text" required value={newEvent.name} onChange={(e) => setNewEvent({...newEvent, name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>Category</label>
                <select value={newEvent.category} onChange={(e) => setNewEvent({...newEvent, category: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}>
                  <option value="Cultural">Cultural Fest</option>
                  <option value="Sports">Sports Meet</option>
                  <option value="Workshop">Technical Workshop</option>
                  <option value="Exhibition">Media Exhibition</option>
                </select>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px' }}>Description</label>
                <textarea required rows="3" value={newEvent.description} onChange={(e) => setNewEvent({...newEvent, description: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'none' }}></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'end', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ backgroundColor: '#e2e8f0', color: '#475569', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Save Album</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;