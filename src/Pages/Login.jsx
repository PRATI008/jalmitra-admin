import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaLock, FaEnvelope, FaEye, FaEyeSlash, FaTint, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import '../Pages/CSS/Login.css';
import adminApi from '../services/api';
import { showSuccess, showError } from '../utils/notify';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      await adminApi.login(email, password);
      showSuccess('Signed in to Admin Dashboard');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.message || 'Invalid admin credentials';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@jalmitra.com');
    setPassword('admin');
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        {/* Left Side Branding */}
        <div className="login-brand-side">
          <div className="brand-logo-circle">
            <FaTint />
          </div>
          <h2>JalMitra</h2>
          <p className="brand-badge">Super Admin Portal</p>
          <div className="brand-features">
            <div className="feat-item"><FaCheckCircle /> Complete Platform Analytics</div>
            <div className="feat-item"><FaCheckCircle /> Real-time Order Monitoring</div>
            <div className="feat-item"><FaCheckCircle /> Supplier Approvals &amp; Blocking</div>
            <div className="feat-item"><FaCheckCircle /> Subscription Plan Management</div>
          </div>
        </div>

        {/* Right Side Form */}
        <div className="login-form-side">
          <div className="form-header">
            <h3>Admin Sign In</h3>
            <p>Access your central control dashboard</p>
          </div>

          {error && (
            <div className="login-error-alert" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaExclamationTriangle /> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-form" autoComplete="off">
            <div className="form-group">
              <label>Admin Email</label>
              <div className="input-group">
                <span className="input-icon"><FaEnvelope /></span>
                <input
                  type="email"
                  name="admin_email_field"
                  autoComplete="off"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-group">
                <span className="input-icon"><FaLock /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="admin_password_field"
                  autoComplete="new-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pwd-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
