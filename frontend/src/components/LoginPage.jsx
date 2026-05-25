import React, { useState } from 'react';
import axios from 'axios';
import '../styles/LoginPage.css'; // You'll need to create this CSS file

function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Use the environment variable instead of hardcoding the URL
      const baseUrl = import.meta.env.VITE_APP_API_URL.endsWith('/') ? import.meta.env.VITE_APP_API_URL : `${import.meta.env.VITE_APP_API_URL}/`;
      const response = await axios.post(`${baseUrl}auth/token/`, {
        username,
        password,
      });

      const { access, refresh } = response.data;
      localStorage.setItem('accessToken', access);
      localStorage.setItem('refreshToken', refresh);
      
      console.log('Login successful. Tokens stored.');
      onLoginSuccess(); // Notify parent component (App.jsx)
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
      // Clear tokens if login fails
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login to FreshLogic</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
          {error && <p className="error-message">{error}</p>}
        </form>
        <p className="register-link">
          Don't have an account? <a href="/register">Register here</a> {/* Assuming you'll have a register page */}
        </p>
      </div>
    </div>
  );
}

export default LoginPage;