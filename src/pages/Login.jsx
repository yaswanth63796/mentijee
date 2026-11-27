import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap, Mail, Lock, Eye, EyeOff, AlertCircle,
  ArrowRight, Atom, Flame, Calculator, CheckCircle2, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import authBgImg from '../assets/redesign/auth_panel_bg.png';

export const Login = () => {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Load remembered email if present
  useEffect(() => {
    const savedEmail = localStorage.getItem('mentijee_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Redirect if already logged in based on role
  useEffect(() => {
    if (user && user.role) {
      if (user.role === 'ADMIN' || user.role === 'ROLE_ADMIN') {
        navigate('/admin/contests', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please provide both your registered email and password.');
      return;
    }

    setLoading(true);
    try {
      if (rememberMe) {
        localStorage.setItem('mentijee_remembered_email', trimmedEmail);
      } else {
        localStorage.removeItem('mentijee_remembered_email');
      }

      const res = await login(trimmedEmail, password);
      if (res.success) {
        const userRole = res.user?.role || 'STUDENT';
        if (userRole === 'ADMIN' || userRole === 'ROLE_ADMIN') {
          navigate('/admin/contests');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message || 'Invalid email or password. Please verify your credentials and try again.');
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Authentication failed. Please verify your credentials and try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--mj-bg)' }}>
      <Navbar />

      <main className="mj-auth-viewport">
        <div className="mj-auth-card-container">
          {/* Left Panel: Deep Navy Visual (Screen 2 Reference) */}
          <div className="mj-auth-left-panel">
            <div>
              {/* Logo */}
              <div className="mj-auth-left-logo">
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff'
                }}>
                  <GraduationCap size={22} />
                </div>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
                  MentiJEE
                </span>
              </div>

              {/* Headings */}
              <h2 className="mj-auth-left-heading">
                Dream. Practice. Achieve.
              </h2>
              <p className="mj-auth-left-sub">
                Your journey to IIT starts here.
              </p>

              {/* 3 Floating 3D Subject Badges */}
              <div className="mj-auth-subjects-strip">
                <div className="mj-glow-badge mj-glow-blue">
                  <Atom size={26} />
                  <span>Physics</span>
                </div>
                <div className="mj-glow-badge mj-glow-purple">
                  <Flame size={26} />
                  <span>Chemistry</span>
                </div>
                <div className="mj-glow-badge mj-glow-green">
                  <Calculator size={26} />
                  <span>Mathematics</span>
                </div>
              </div>
            </div>

            {/* Glowing Book & Campus Silhouette Art */}
            <div className="mj-auth-book-art">
              <img
                src={authBgImg}
                alt="Open glowing book to success"
                className="mj-auth-book-img"
              />
            </div>
          </div>

          {/* Right Panel: Clean White Authentication Form */}
          <div className="mj-auth-right-panel">
            {/* Top Tabs (Login / Register) */}
            <div className="mj-auth-tabs">
              <button
                type="button"
                className="mj-auth-tab-btn active"
                onClick={() => {}}
              >
                Login
              </button>
              <button
                type="button"
                className="mj-auth-tab-btn"
                onClick={() => navigate('/register')}
              >
                Register
              </button>
            </div>

            <h1 className="mj-auth-form-title">Welcome Back!</h1>
            <p className="mj-auth-form-sub">Continue your journey towards JEE success.</p>

            {/* Error Message */}
            {error && (
              <div style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#DC2626',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                marginBottom: '1.25rem'
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email Address */}
              <div className="mj-form-group">
                <label className="mj-input-label">Email Address</label>
                <div className="mj-input-wrapper">
                  <Mail size={18} className="mj-input-icon" />
                  <input
                    type="email"
                    className="mj-input"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="mj-form-group">
                <label className="mj-input-label">Password</label>
                <div className="mj-input-wrapper">
                  <Lock size={18} className="mj-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="mj-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="mj-input-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot Password */}
              <div className="mj-auth-row-meta">
                <label className="mj-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{ accentColor: 'var(--mj-royal)', cursor: 'pointer' }}
                  />
                  <span>Remember me</span>
                </label>

                <span
                  className="mj-forgot-link"
                  onClick={() => setShowForgotModal(true)}
                >
                  Forgot Password?
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="mj-btn mj-btn-navy"
                style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Login'}
              </button>
            </form>

            {/* Divider */}
            <div className="mj-auth-divider">
              <span>OR</span>
            </div>

            {/* Switch Link */}
            <div className="mj-auth-footer-prompt">
              New to MentiJEE?{' '}
              <Link to="/register" className="mj-auth-switch-link">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(8, 36, 92, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '440px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
              Account Recovery
            </h3>
            <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              If you forgot your password, please contact your MentiJEE administrator or support team at <strong>support@mentijee.com</strong> to verify your registered email and reset your access.
            </p>
            <button
              className="mj-btn mj-btn-royal"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setShowForgotModal(false)}
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
