import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authService from '../../services/auth.service';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username || !formData.password) {
      setError('Please enter both username and password');
      return;
    }

    setLoading(true);

    try {
      await authService.login(formData.username, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  };

  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '32px',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: '8px',
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: '#718096',
  };

  const errorStyle = {
    backgroundColor: '#fee',
    border: '1px solid #fcc',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '20px',
    color: '#c53030',
    fontSize: '14px',
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const inputGroupStyle = {
    display: 'flex',
    flexDirection: 'column',
  };

  const labelStyle = {
    fontSize: '14px',
    fontWeight: '500',
    color: '#2d3748',
    marginBottom: '8px',
  };

  const inputStyle = {
    padding: '12px 16px',
    fontSize: '14px',
    border: '1px solid #cbd5e0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.2s',
  };

  const buttonStyle = {
    backgroundColor: loading ? '#9ca3af' : '#667eea',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '600',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
  };

  const hintStyle = {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e2e8f0',
  };

  const hintBoxStyle = {
    backgroundColor: '#edf2f7',
    borderRadius: '8px',
    padding: '16px',
  };

  const hintTitleStyle = {
    fontSize: '13px',
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: '8px',
  };

  const hintTextStyle = {
    fontSize: '12px',
    color: '#4a5568',
    margin: '4px 0',
  };

  const codeStyle = {
    fontFamily: 'monospace',
    fontWeight: '600',
    backgroundColor: '#fff',
    padding: '2px 6px',
    borderRadius: '4px',
  };

  const footerStyle = {
    textAlign: 'center',
    marginTop: '24px',
    color: '#ffffff',
    fontSize: '13px',
  };

  return (
    <div style={containerStyle}>
      <div>
        <div style={cardStyle}>
          <div style={headerStyle}>
            <h1 style={titleStyle}>Welcome Back</h1>
            <p style={subtitleStyle}>Sign in to IPC Network Management</p>
          </div>

          {error && (
            <div style={errorStyle}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={formStyle}>
            <div style={inputGroupStyle}>
              <label htmlFor="username" style={labelStyle}>
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Enter your username"
                disabled={loading}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
              />
            </div>

            <div style={inputGroupStyle}>
              <label htmlFor="password" style={labelStyle}>
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Enter your password"
                disabled={loading}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={buttonStyle}
              onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#5568d3')}
              onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#667eea')}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={hintStyle}>
            <div style={hintBoxStyle}>
              <p style={hintTitleStyle}>Default Credentials:</p>
              <p style={hintTextStyle}>
                Username: <span style={codeStyle}>admin</span>
              </p>
              <p style={hintTextStyle}>
                Password: <span style={codeStyle}>admin123</span>
              </p>
            </div>
          </div>
        </div>

        <div style={footerStyle}>
          <p>IPC Network Management System © 2025</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
