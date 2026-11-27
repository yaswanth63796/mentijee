import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Trophy, BarChart2, Star,
  Atom, Flame, Calculator, Sparkles, CheckCircle2,
  Clock, ShieldCheck, Award, ArrowUpRight, ChevronRight,
  TrendingUp, Target, Users
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import { getPublishedContests } from '../api/contestApi';
import heroStudentImg from '../assets/redesign/hero_student.png';

export const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { startSession } = usePractice();

  const [contests, setContests] = useState([]);
  const [loadingContests, setLoadingContests] = useState(true);

  // Real-time countdown for nearest contest
  const [countdown, setCountdown] = useState({
    label: 'Status',
    text: 'Loading...',
    isLive: false,
    isUpcoming: false,
  });

  const fetchContests = async () => {
    try {
      const data = await getPublishedContests();
      if (Array.isArray(data)) {
        setContests(data);
      }
    } catch (err) {
      // Fallback gracefully
    } finally {
      setLoadingContests(false);
    }
  };

  useEffect(() => {
    fetchContests();
    const interval = setInterval(fetchContests, 15000);
    return () => clearInterval(interval);
  }, []);

  const activeContest = contests.length > 0
    ? (contests.find((c) => c.dynamicState === 'ACTIVE') || contests.find((c) => c.dynamicState === 'UPCOMING') || contests[0])
    : null;

  // Real-time ticking timer (every 1 second)
  useEffect(() => {
    if (!activeContest?.startTime) return;

    const tick = () => {
      const now = Date.now();
      const startMs = new Date(activeContest.startTime).getTime();
      const endMs = new Date(activeContest.endTime).getTime();

      if (now < startMs) {
        const diff = Math.max(0, startMs - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setCountdown({
          label: 'Starts in',
          text: `${days > 0 ? `${days}d ` : ''}${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`,
          isLive: false,
          isUpcoming: true,
        });
      } else if (now < endMs) {
        const diff = Math.max(0, endMs - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setCountdown({
          label: 'Ends in',
          text: `${days > 0 ? `${days}d ` : ''}${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`,
          isLive: true,
          isUpcoming: false,
        });
      } else {
        setCountdown({
          label: 'Status',
          text: 'Contest Ended',
          isLive: false,
          isUpcoming: false,
        });
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [activeContest]);

  return (
    <div className="mj-page-wrapper" style={{ minHeight: '100vh', background: 'var(--mj-bg)' }}>
      {/* 1. Navigation Bar */}
      <Navbar />

      {/* 2. Hero Section (Screen 1 Reference) */}
      <section className="mj-hero-section">
        <div className="mj-hero-bg-formulas" />

        <div className="mj-container">
          <div className="mj-hero-grid">
            {/* Left Hero Column */}
            <div className="mj-hero-left">
              <div className="mj-pill-badge">
                <Sparkles size={15} style={{ marginRight: '4px' }} />
                <span>Ace the JEE with MentiJEE</span>
              </div>

              <h1 className="mj-hero-title">
                Your JEE Preparation.<br />
                Your Competition.<br />
                Your <span className="highlight-blue">Success.</span>
              </h1>

              <p className="mj-hero-desc">
                Practice smarter, challenge yourself in weekly JEE contests, and track your progress across Physics, Chemistry and Mathematics.
              </p>

              <div className="mj-hero-actions">
                <button
                  className="mj-btn mj-btn-royal mj-btn-pill"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1rem' }}
                  onClick={() => {
                    if (!user) { navigate('/login'); return; }
                    startSession();
                    navigate('/subjects');
                  }}
                >
                  Start Practicing <ArrowRight size={18} />
                </button>

                <button
                  className="mj-btn mj-btn-outline mj-btn-pill"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1rem' }}
                  onClick={() => user ? navigate('/contests') : navigate('/login')}
                >
                  Explore Contests
                </button>
              </div>
            </div>

            {/* Right Hero Column: Educational Illustration & Floating Cards */}
            <div className="mj-hero-visual-wrapper">
              <div className="mj-hero-art-container">
                {/* Floating Mathematical Formulas & Overlay */}
                <div style={{
                  position: 'absolute',
                  top: '25px',
                  left: '20px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'rgba(37, 99, 235, 0.45)',
                  fontFamily: 'serif',
                  pointerEvents: 'none'
                }}>
                  E = mc²
                </div>

                <div style={{
                  position: 'absolute',
                  top: '120px',
                  left: '10px',
                  fontSize: '1rem',
                  color: 'rgba(37, 99, 235, 0.35)',
                  fontFamily: 'monospace',
                  pointerEvents: 'none'
                }}>
                  ∫ f(x)dx &nbsp;•&nbsp; λ = h/p
                </div>

                {/* Student with Backpack Artwork */}
                <img
                  src={heroStudentImg}
                  alt="JEE Aspirant studying at university"
                  className="mj-hero-student-img"
                />

                {/* Floating Card: Weekly Contest (Real-time data) */}
                <div className="mj-floating-contest-card">
                  <div className="mj-float-contest-header">
                    <Trophy size={16} color="#F59E0B" />
                    <span>Weekly Contest</span>
                  </div>
                  <div className="mj-float-contest-meta">
                    {activeContest?.totalQuestions || 15} Questions<br />
                    3 Subjects • {activeContest?.durationMinutes || 60}m
                  </div>
                  <button
                    className="mj-float-contest-btn"
                    onClick={() => user ? navigate('/contests') : navigate('/login')}
                  >
                    {countdown.isLive ? 'Join Live' : 'Join Now'}
                  </button>
                </div>

                {/* Floating Card: Leaderboard */}
                <div className="mj-floating-leaderboard-card">
                  <div className="mj-float-lb-title">Leaderboard</div>

                  <div className="mj-float-lb-row">
                    <span className="mj-rank-num mj-rank-1">1</span>
                    <div className="mj-lb-avatar-small" style={{ background: '#FEF3C7', color: '#B45309' }}>A</div>
                    <div className="mj-lb-bar">
                      <div className="mj-lb-bar-fill" style={{ width: '92%', background: '#F59E0B' }}></div>
                    </div>
                  </div>

                  <div className="mj-float-lb-row">
                    <span className="mj-rank-num mj-rank-2">2</span>
                    <div className="mj-lb-avatar-small" style={{ background: '#F1F5F9', color: '#475569' }}>P</div>
                    <div className="mj-lb-bar">
                      <div className="mj-lb-bar-fill" style={{ width: '84%', background: '#94A3B8' }}></div>
                    </div>
                  </div>

                  <div className="mj-float-lb-row">
                    <span className="mj-rank-num mj-rank-3">3</span>
                    <div className="mj-lb-avatar-small" style={{ background: '#FFEDD5', color: '#9A3412' }}>V</div>
                    <div className="mj-lb-bar">
                      <div className="mj-lb-bar-fill" style={{ width: '76%', background: '#F97316' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Floating Feature Cards along bottom of hero */}
          <div className="mj-hero-features-row">
            <div className="mj-feature-card" onClick={() => user ? navigate('/subjects') : navigate('/login')} style={{ cursor: 'pointer' }}>
              <div className="mj-feature-icon-box mj-icon-box-blue">
                <BookOpen size={24} />
              </div>
              <h3 className="mj-feature-title">Subject-wise Practice</h3>
              <p className="mj-feature-desc">Physics • Chemistry • Maths with topic-wise questions</p>
            </div>

            <div className="mj-feature-card" onClick={() => user ? navigate('/contests') : navigate('/login')} style={{ cursor: 'pointer' }}>
              <div className="mj-feature-icon-box mj-icon-box-amber">
                <Trophy size={24} />
              </div>
              <h3 className="mj-feature-title">Weekly JEE Contests</h3>
              <p className="mj-feature-desc">Compete & climb the leaderboard with timed challenges</p>
            </div>

            <div className="mj-feature-card" onClick={() => navigate(user ? '/dashboard' : '/login')} style={{ cursor: 'pointer' }}>
              <div className="mj-feature-icon-box mj-icon-box-cyan">
                <BarChart2 size={24} />
              </div>
              <h3 className="mj-feature-title">Performance Tracking</h3>
              <p className="mj-feature-desc">Track your progress with detailed analytics and accuracy</p>
            </div>

            <div className="mj-feature-card" onClick={() => user ? navigate('/contests') : navigate('/login')} style={{ cursor: 'pointer' }}>
              <div className="mj-feature-icon-box mj-icon-box-gold">
                <Star size={24} />
              </div>
              <h3 className="mj-feature-title">Live Leaderboard</h3>
              <p className="mj-feature-desc">See where you stand among top aspirants across India</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Subjects Section */}
      <section className="mj-section" id="subjects" style={{ background: '#ffffff' }}>
        <div className="mj-container">
          <div className="mj-section-header">
            <div className="mj-section-badge">Master the Syllabus</div>
            <h2 className="mj-section-title">Core JEE Subjects</h2>
            <p className="mj-section-desc">
              Practice verified questions curated specifically for JEE Main and JEE Advanced standards.
            </p>
          </div>

          <div className="mj-subjects-grid">
            {/* Physics */}
            <div className="mj-subject-card">
              <div>
                <span className="mj-subject-badge" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                  PHYSICS
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#EFF6FF', color: '#2563EB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Atom size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--mj-text-primary)' }}>
                    Physics
                  </h3>
                </div>
                <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Mechanics, Electrodynamics, Optics, Thermodynamics, Modern Physics, and SHM problems.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--mj-text-secondary)', marginBottom: '1.5rem' }}>
                  <span>✓ 5 Questions / Test</span>
                  <span>✓ Detailed Solutions</span>
                </div>
              </div>
              <button
                className="mj-btn mj-btn-navy"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => user ? navigate('/practice/2') : navigate('/login')}
              >
                Practice Physics <ChevronRight size={18} />
              </button>
            </div>

            {/* Chemistry */}
            <div className="mj-subject-card">
              <div>
                <span className="mj-subject-badge" style={{ background: '#F5F3FF', color: '#7C3AED' }}>
                  CHEMISTRY
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#F5F3FF', color: '#7C3AED',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Flame size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--mj-text-primary)' }}>
                    Chemistry
                  </h3>
                </div>
                <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Physical Chemistry calculations, Organic reaction mechanisms, and Inorganic periodic trends.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--mj-text-secondary)', marginBottom: '1.5rem' }}>
                  <span>✓ 5 Questions / Test</span>
                  <span>✓ Reaction Explanations</span>
                </div>
              </div>
              <button
                className="mj-btn mj-btn-navy"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => user ? navigate('/practice/3') : navigate('/login')}
              >
                Practice Chemistry <ChevronRight size={18} />
              </button>
            </div>

            {/* Mathematics */}
            <div className="mj-subject-card">
              <div>
                <span className="mj-subject-badge" style={{ background: '#ECFDF5', color: '#059669' }}>
                  MATHEMATICS
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#ECFDF5', color: '#059669',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Calculator size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--mj-text-primary)' }}>
                    Mathematics
                  </h3>
                </div>
                <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Differential and Integral Calculus, Coordinate Geometry, Vectors, Probability, and Algebra.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--mj-text-secondary)', marginBottom: '1.5rem' }}>
                  <span>✓ 5 Questions / Test</span>
                  <span>✓ Step-by-Step Proofs</span>
                </div>
              </div>
              <button
                className="mj-btn mj-btn-navy"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => user ? navigate('/practice/4') : navigate('/login')}
              >
                Practice Mathematics <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="mj-section" id="about" style={{ background: 'var(--mj-bg)' }}>
        <div className="mj-container">
          <div className="mj-section-header">
            <div className="mj-section-badge">Structured Learning</div>
            <h2 className="mj-section-title">How MentiJEE Works</h2>
            <p className="mj-section-desc">
              Four deliberate steps engineered to maximize your problem-solving accuracy and time discipline.
            </p>
          </div>

          <div className="mj-timeline-grid">
            <div className="mj-step-card">
              <div className="mj-step-circle">1</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
                Register
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--mj-text-muted)', margin: 0, lineHeight: 1.5 }}>
                Create your student account in seconds and specify your target JEE examination year.
              </p>
            </div>

            <div className="mj-step-card">
              <div className="mj-step-circle">2</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
                Practice
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--mj-text-muted)', margin: 0, lineHeight: 1.5 }}>
                Solve subject-specific question sets with instant feedback and step-by-step verified explanations.
              </p>
            </div>

            <div className="mj-step-card">
              <div className="mj-step-circle">3</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
                Compete
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--mj-text-muted)', margin: 0, lineHeight: 1.5 }}>
                Participate in weekly national contests with strict NTA JEE marking (+4 marks / -1 penalty).
              </p>
            </div>

            <div className="mj-step-card">
              <div className="mj-step-circle">4</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
                Improve
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--mj-text-muted)', margin: 0, lineHeight: 1.5 }}>
                Review detailed performance analytics, identify weak subjects, and systematically raise your AIR rank.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Weekly Contest Showcase (Uses Actual Backend Data with Live Real-time Countdown) */}
      <section className="mj-section" style={{ background: '#ffffff' }}>
        <div className="mj-container">
          <div className="mj-showcase-card">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#FFFBEB', color: '#D97706', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem' }}>
                <Trophy size={14} />
                <span>BENCHMARK EXAMINATION</span>
              </div>

              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--mj-text-primary)', margin: '0 0 0.85rem 0' }}>
                {activeContest ? activeContest.title : 'Weekly JEE Premier Challenge'}
              </h2>

              <p style={{ color: 'var(--mj-text-muted)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                {activeContest?.description || 'Test your speed and concept mastery with standard 15-question sets divided equally across Physics, Chemistry, and Mathematics.'}
              </p>

              {/* 15 Questions Breakdown */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1rem',
                background: 'var(--mj-bg)',
                padding: '1.25rem',
                borderRadius: '12px',
                border: '1px solid var(--mj-border-soft)',
                marginBottom: '2rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563EB' }}>PHYSICS</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--mj-text-primary)' }}>5 Questions</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#7C3AED' }}>CHEMISTRY</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--mj-text-primary)' }}>5 Questions</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#059669' }}>MATHEMATICS</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--mj-text-primary)' }}>5 Questions</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <button
                  className="mj-btn mj-btn-royal"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1rem' }}
                  onClick={() => user ? navigate('/contests') : navigate('/login')}
                >
                  Join Contest <ArrowRight size={18} />
                </button>
                <button
                  className="mj-btn mj-btn-outline"
                  onClick={() => user ? navigate('/contests') : navigate('/login')}
                >
                  View Full Schedule
                </button>
              </div>
            </div>

            {/* Contest Status Info Box with Real-time Clock */}
            <div style={{
              background: 'linear-gradient(145deg, #06193E 0%, #08245C 100%)',
              color: '#ffffff',
              borderRadius: '16px',
              padding: '2.5rem 2rem',
              textAlign: 'center',
              boxShadow: '0 10px 25px rgba(8, 36, 92, 0.25)',
              position: 'relative'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                color: '#FBBF24'
              }}>
                <Trophy size={30} />
              </div>

              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#BFDBFE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {countdown.label}
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', margin: '0.25rem 0 1rem 0', fontFamily: 'monospace' }}>
                {countdown.text}
              </div>

              <div style={{ fontSize: '0.9rem', color: '#BFDBFE', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                Marking Scheme: <strong style={{ color: '#ffffff' }}>+{activeContest?.correctMarks || 4} / -{activeContest?.negativeMarks || 1}</strong><br />
                Total Marks: <strong style={{ color: '#ffffff' }}>{activeContest?.maxMarks || 60} Marks</strong>
              </div>

              <div style={{
                background: countdown.isLive ? 'rgba(220, 38, 38, 0.35)' : 'rgba(255, 255, 255, 0.1)',
                border: countdown.isLive ? '1px solid #EF4444' : '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem',
                fontSize: '0.88rem',
                color: '#ffffff',
                fontWeight: 600
              }}>
                {countdown.isLive
                  ? '⚡ Contest is Active Now!'
                  : countdown.isUpcoming
                  ? '📅 Scheduled: Opens on Schedule'
                  : '🏁 Completed Benchmark Challenge'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Performance Preview Section */}
      <section className="mj-section" style={{ background: 'var(--mj-bg)' }}>
        <div className="mj-container">
          <div className="mj-section-header">
            <div className="mj-section-badge">Actionable Intelligence</div>
            <h2 className="mj-section-title">Performance Analytics</h2>
            <p className="mj-section-desc">
              Understand where you lose marks before the actual exam day.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1.5rem',
          }}>
            <div className="mj-feature-card">
              <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--mj-royal)', marginBottom: '0.5rem' }}>
                99.4%
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--mj-text-primary)', margin: '0 0 0.4rem 0' }}>
                Score Accuracy
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--mj-text-muted)', margin: 0 }}>
                Instant verification matching official NTA answer keys.
              </p>
            </div>

            <div className="mj-feature-card">
              <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#10B981', marginBottom: '0.5rem' }}>
                1m 45s
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--mj-text-primary)', margin: '0 0 0.4rem 0' }}>
                Time Management
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--mj-text-muted)', margin: 0 }}>
                Per-question pacing benchmarks to prevent time pressure.
              </p>
            </div>

            <div className="mj-feature-card">
              <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#8B5CF6', marginBottom: '0.5rem' }}>
                100%
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--mj-text-primary)', margin: '0 0 0.4rem 0' }}>
                Subject Balance
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--mj-text-muted)', margin: 0 }}>
                Balanced 5-5-5 question spread across all three sciences.
              </p>
            </div>

            <div className="mj-feature-card">
              <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#F59E0B', marginBottom: '0.5rem' }}>
                Live AIR
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--mj-text-primary)', margin: '0 0 0.4rem 0' }}>
                National Ranking
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--mj-text-muted)', margin: 0 }}>
                Real-time WebSocket leaderboard updates upon every submission.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA Section */}
      <section className="mj-cta-section">
        <div className="mj-container">
          <h2 className="mj-cta-title">
            Every Question Takes You One Step Closer.
          </h2>
          <p className="mj-cta-desc">
            Join thousands of JEE aspirants practicing daily and benchmarking their All-India Rank on MentiJEE.
          </p>
          <button
            className="mj-btn mj-btn-royal mj-btn-pill"
            style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', background: '#ffffff', color: 'var(--mj-navy)' }}
            onClick={() => navigate('/register')}
          >
            Start Your JEE Journey <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* 8. Professional Footer */}
      <footer className="mj-footer">
        <div className="mj-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '38px', height: '38px', background: 'var(--mj-navy)',
                  color: '#ffffff', borderRadius: '10px', display: 'flex',
                  alignItems: 'center', justifyContent: 'center'
                }}>
                  <Award size={20} />
                </div>
                <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--mj-navy)' }}>
                  Menti<span style={{ color: 'var(--mj-royal)' }}>JEE</span>
                </span>
              </div>
              <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.92rem', lineHeight: 1.6, maxWidth: '320px' }}>
                A dedicated JEE Main and JEE Advanced preparation and weekly contest platform with deterministic evaluation and real-time national ranking.
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '1.25rem' }}>
                Platform
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Link to="/subjects" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Practice Modules</Link>
                <Link to="/contests" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Weekly Contests</Link>
                <Link to="/dashboard" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Student Dashboard</Link>
                <Link to="/performance" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Performance Analytics</Link>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '1.25rem' }}>
                Subjects
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Link to="/practice/2" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Physics Practice</Link>
                <Link to="/practice/3" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Chemistry Practice</Link>
                <Link to="/practice/4" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Mathematics Practice</Link>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '1.25rem' }}>
                Account
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Link to="/login" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Student Login</Link>
                <Link to="/register" style={{ color: 'var(--mj-text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>New Registration</Link>
              </div>
            </div>
          </div>

          <div style={{
            borderTop: '1px solid var(--mj-border-soft)',
            paddingTop: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.85rem',
            color: 'var(--mj-text-light)'
          }}>
            <div>
              © 2026 MentiJEE Excellence Platform. Designed for JEE Aspirants.
            </div>
            <div>
              Aligned with NTA JEE Examination Standards
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
