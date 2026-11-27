import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap, User, Mail, Phone, Lock, Eye, EyeOff,
  AlertCircle, CheckCircle2, Atom, Flame, Calculator
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import authBgImg from '../assets/redesign/auth_panel_bg.png';

export const Register = () => {
  const navigate = useNavigate();
  const { register, login } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    targetCategory: 'Class 12',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password strength meter
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: '#EF4444' };
    if (score === 2) return { score: 2, label: 'Fair', color: '#F59E0B' };
    if (score === 3) return { score: 3, label: 'Good', color: '#2563EB' };
    return { score: 4, label: 'Strong', color: '#10B981' };
  };

  const strength = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please provide a valid email address format (e.g. student@example.com).');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please verify your password confirmation.');
      return;
    }

    if (!agreed) {
      setError('Please acknowledge the Terms of Service.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        targetCategory: formData.targetCategory,
        password: formData.password,
        role: 'STUDENT',
      };

      const res = await register(payload);

      if (res && res.status === 'success') {
        setSuccess('Registration successful! Redirecting to student dashboard...');
        try {
          await login(payload.email, payload.password);
          setTimeout(() => {
            navigate('/dashboard');
          }, 800);
        } catch (loginErr) {
          navigate('/login');
        }
      } else {
        setError(res?.message || 'Registration failed. Please check your information and try again.');
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Registration failed. This email may already be in use.';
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

          {/* Right Panel: Clean White Registration Form */}
          <div className="mj-auth-right-panel" style={{ padding: '2.5rem 3.5rem' }}>
            {/* Top Tabs (Login / Register) */}
            <div className="mj-auth-tabs">
              <button
                type="button"
                className="mj-auth-tab-btn"
                onClick={() => navigate('/login')}
              >
                Login
              </button>
              <button
                type="button"
                className="mj-auth-tab-btn active"
                onClick={() => { }}
              >
                Register
              </button>
            </div>

            <h1 className="mj-auth-form-title">Join MentiJEE</h1>
            <p className="mj-auth-form-sub">Start your structured JEE journey today.</p>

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
                marginBottom: '1rem'
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#059669',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                marginBottom: '1rem'
              }}>
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Full Name */}
              <div className="mj-form-group" style={{ marginBottom: '1rem' }}>
                <label className="mj-input-label">Full Name</label>
                <div className="mj-input-wrapper">
                  <User size={18} className="mj-input-icon" />
                  <input
                    type="text"
                    className="mj-input"
                    placeholder="Aarav Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Email & Phone in 2 Columns */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.85rem', marginBottom: '1rem' }}>
                <div>
                  <label className="mj-input-label">Email Address</label>
                  <div className="mj-input-wrapper">
                    <Mail size={18} className="mj-input-icon" />
                    <input
                      type="email"
                      className="mj-input"
                      placeholder="student@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mj-input-label">Mobile Number</label>
                  <div className="mj-input-wrapper">
                    <Phone size={18} className="mj-input-icon" />
                    <input
                      type="tel"
                      className="mj-input"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* JEE Category Selector */}
              <div className="mj-form-group" style={{ marginBottom: '1rem' }}>
                <label className="mj-input-label">JEE Preparation Stage</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
                  {['Class 11', 'Class 12', 'Dropper'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormData({ ...formData, targetCategory: cat })}
                      style={{
                        padding: '0.55rem',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        fontFamily: 'inherit',
                        borderRadius: '8px',
                        border: formData.targetCategory === cat ? '2px solid var(--mj-royal)' : '1px solid var(--mj-border)',
                        background: formData.targetCategory === cat ? 'var(--mj-royal-light)' : '#ffffff',
                        color: formData.targetCategory === cat ? 'var(--mj-royal)' : 'var(--mj-text-secondary)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '0.5rem' }}>
                <div>
                  <label className="mj-input-label">Password</label>
                  <div className="mj-input-wrapper">
                    <Lock size={18} className="mj-input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="mj-input"
                      placeholder="Min 6 chars"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      className="mj-input-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex="-1"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mj-input-label">Confirm Password</label>
                  <div className="mj-input-wrapper">
                    <Lock size={18} className="mj-input-icon" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="mj-input"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      className="mj-input-eye-btn"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      tabIndex="-1"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', fontSize: '0.78rem' }}>
                  <div style={{ flex: 1, display: 'flex', gap: '4px', height: '4px' }}>
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        style={{
                          flex: 1,
                          borderRadius: '2px',
                          background: step <= strength.score ? strength.color : '#E2E8F0',
                          transition: 'background 0.2s ease'
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ color: strength.color, fontWeight: 700 }}>
                    {strength.label}
                  </span>
                </div>
              )}

              {/* Terms Checkbox */}
              <div style={{ margin: '1rem 0 1.25rem 0' }}>
                <label className="mj-checkbox-label" style={{ fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    style={{ accentColor: 'var(--mj-royal)', cursor: 'pointer' }}
                  />
                  <span>I agree to MentiJEE honor code and examination rules</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="mj-btn mj-btn-navy"
                style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? 'Creating Student Profile...' : 'Register as Student'}
              </button>
            </form>

            {/* Switch Link */}
            <div className="mj-auth-footer-prompt" style={{ marginTop: '1.25rem' }}>
              Already registered?{' '}
              <Link to="/login" className="mj-auth-switch-link">
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Register;
