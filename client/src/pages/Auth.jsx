import React, { useState } from 'react';
import axios from 'axios';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Viewer' });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Connecting to secure gateway...');
    setIsError(false);
    
    try {
      // Choose the right endpoint based on screen state
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      
      // Send data to our backend server on Port 5000
      const response = await axios.post(`http://localhost:5000${endpoint}`, formData);
      
      setIsError(false);
      setMessage(response.data.message);

      // If login is successful, save user details into the browser memory
      if (isLogin && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setMessage('Access Granted! Redirecting to dashboard... 🔓');
        // We will build the dashboard redirect next!
      }

    } catch (error) {
      setIsError(true);
      if (error.response && error.response.data) {
        setMessage(error.response.data.message); // Show actual error from database (e.g., "User already exists")
      } else {
        setMessage('Cannot connect to backend server. Is it running?');
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ backgroundColor: '#ffffff', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '28px', fontWeight: 'bold', color: '#1e3a8a', marginBottom: '8px' }}>
          {isLogin ? 'Welcome Back 👋' : 'Create Account 🚀'}
        </h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '24px' }}>
          {isLogin ? 'Sign in to access your media vault' : 'Join the event photo sharing network'}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#334155' }}>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#334155' }}>Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#334155' }}>Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#334155' }}>Your Role</label>
              <select name="role" value={formData.role} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}>
                <option value="Viewer">Viewer (Default)</option>
                <option value="Photographer">Photographer</option>
                <option value="Club Member">Club Member</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          )}

          <button type="submit" style={{ width: '100%', backgroundColor: '#2563eb', color: 'white', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        {message && (
          <p style={{ textAlign: 'center', marginTop: '16px', color: isError ? '#ef4444' : '#10b981', fontWeight: '600', fontSize: '14px' }}>
            {message}
          </p>
        )}

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button onClick={() => { setIsLogin(!isLogin); setMessage(''); }} style={{ background: 'none', border: 'none', color: '#475569', fontSize: '14px', cursor: 'pointer', textDecoration: 'underline' }}>
            {isLogin ? "Don't have an account? Register here" : 'Already have an account? Login here'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;