import React, { useState } from 'react';
import { authApi } from '../services/api';
import './Login.css';

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password123');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('ADMIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');

  const checkPasswordStrength = (pwd) => {
    if (!pwd) {
      setPasswordStrength('');
      return;
    }
    if (pwd.length < 6) {
      setPasswordStrength('Weak');
    } else if (pwd.length < 10) {
      setPasswordStrength('Medium');
    } else if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && /[!@#$%^&*]/.test(pwd)) {
      setPasswordStrength('Strong');
    } else {
      setPasswordStrength('Medium');
    }
  };

  const handlePasswordChange = (pwd) => {
    setPassword(pwd);
    checkPasswordStrength(pwd);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authApi.login(email, password);
      const { token, user } = response.data.data;
      setSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        onLogin(token, user);
      }, 500);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.register({
        email,
        password,
        fullName,
        organizationName,
        role
      });
      setSuccess('Account created successfully! Logging you in...');
      setTimeout(() => {
        const { token, user } = response.data.data;
        onLogin(token, user);
      }, 500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        {/* Left Side - Branding */}
        <div className="login-branding">
          <div className="brand-icon">
            <div className="icon-box">
              <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}>
                <rect x="40" y="40" width="60" height="60" fill="#0099ff" rx="8" />
                <rect x="110" y="40" width="50" height="60" fill="#00d4ff" rx="8" />
                <path d="M 145 110 Q 160 110 160 95" stroke="#00ff88" strokeWidth="8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <h1 className="brand-title">CAMARD AI</h1>
          <p className="brand-subtitle">Smart AI Surveillance and Intelligent Incident Reporting System</p>
          <p className="brand-description">
            Secure your organization using AI-powered surveillance, real-time monitoring, intelligent incident detection, and advanced analytics.
          </p>
          
          <div className="features">
            <div className="feature-item">
              <span className="feature-icon">🛡️</span>
              <span className="feature-text">AI-Powered Security</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📹</span>
              <span className="feature-text">Real-time Monitoring</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <span className="feature-text">Intelligent Detection</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🏢</span>
              <span className="feature-text">Enterprise Solutions</span>
            </div>
          </div>
        </div>

        {/* Right Side - Login/Register Form */}
        <div className="login-form-wrapper">
          <div className="login-card">
            {isRegister ? (
              <>
                <h2>Create Account</h2>
                <p className="form-subtitle">Join CAMARD AI today</p>
                
                <form onSubmit={handleRegisterSubmit}>
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name *</label>
                    <input
                      type="text"
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="organization">Organization Name *</label>
                    <input
                      type="text"
                      id="organization"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="Enter organization name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="role">Role *</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="role-select">
                      <option value="ADMIN">Admin</option>
                      <option value="OPERATOR">Operator</option>
                      <option value="VIEWER">Viewer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="register-password">Password *</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="register-password"
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        placeholder="At least 6 characters"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                    {passwordStrength && (
                      <div className={`password-strength ${passwordStrength.toLowerCase()}`}>
                        Strength: {passwordStrength}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirm-password">Confirm Password *</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirm-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm your password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  {error && <div className="error-message">{error}</div>}
                  {success && <div className="success-message">{success}</div>}

                  <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        Creating Account...
                      </>
                    ) : (
                      <>✓ Create Account</>
                    )}
                  </button>
                </form>

                <p className="toggle-auth">
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="toggle-link"
                    onClick={() => {
                      setIsRegister(false);
                      setError('');
                      setSuccess('');
                    }}
                  >
                    Login
                  </button>
                </p>
              </>
            ) : (
              <>
                <h2>Welcome Back</h2>
                <p className="form-subtitle">Sign in to your account</p>
                
                <form onSubmit={handleLoginSubmit}>
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="priyasweetley@gmail.com"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  {passwordStrength && !isRegister && (
                    <div className={`password-strength ${passwordStrength.toLowerCase()}`}>
                      Strength: {passwordStrength}
                    </div>
                  )}

                  {error && <div className="error-message">{error}</div>}
                  {success && <div className="success-message">{success}</div>}

                  <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        Logging in...
                      </>
                    ) : (
                      <>✓ Login</>
                    )}
                  </button>
                </form>

                <div className="auth-divider">
                  <span>or</span>
                </div>

                <div className="demo-credentials">
                  <p className="credentials-title">Demo Credentials</p>
                  <div className="credential-row">
                    <span className="label">Email:</span>
                    <span className="value">admin@example.com</span>
                  </div>
                  <div className="credential-row">
                    <span className="label">Password:</span>
                    <span className="value">password123</span>
                  </div>
                </div>

                <p className="toggle-auth">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    className="toggle-link"
                    onClick={() => {
                      setIsRegister(true);
                      setError('');
                      setSuccess('');
                      setEmail('');
                      setPassword('');
                    }}
                  >
                    Create one
                  </button>
                </p>
              </>
            )}

            <div className="login-footer">
              <p className="footer-text">© 2026 CAMARD AI. All rights reserved</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
