import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Trophy, Atom, Flame, Calculator, ArrowRight,
  Clock, ShieldCheck, CheckCircle2, AlertCircle,
  Users, Award, Sparkles, Wifi, ChevronRight
} from 'lucide-react';
import { Client } from '@stomp/stompjs';
import StudentSidebar from '../components/StudentSidebar';
import { useAuth } from '../context/AuthContext';
import { getPublishedContests, getContestLeaderboard, joinContest } from '../api/contestApi';
import trophyBannerImg from '../assets/redesign/trophy_banner.png';

export const ContestsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [contests, setContests] = useState([]);
  const [selectedContest, setSelectedContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Real-time countdown state
  const [countdown, setCountdown] = useState({
    label: 'Status',
    text: 'Loading schedule...',
    isLive: false,
    isUpcoming: false,
    isCompleted: false,
  });

  const [participantName, setParticipantName] = useState(() => {
    return user?.name || localStorage.getItem('mentijee_student_name') || '';
  });
  const [participantEmail, setParticipantEmail] = useState(() => {
    return user?.email || localStorage.getItem('mentijee_student_email') || '';
  });
  const [agreedToRules, setAgreedToRules] = useState(true);

  const stompClientRef = useRef(null);

  // 1. Fetch published contests & setup 10-second polling for admin publications
  const loadContests = async (isInitial = false) => {
    try {
      const data = await getPublishedContests();
      if (Array.isArray(data)) {
        setContests(data);
        if (data.length > 0) {
          setSelectedContest((prev) => {
            if (prev) {
              const stillExists = data.find((c) => c.id === prev.id);
              if (stillExists) return stillExists;
            }
            const active = data.find((c) => c.dynamicState === 'ACTIVE');
            const upcoming = data.find((c) => c.dynamicState === 'UPCOMING');
            return active || upcoming || data[0];
          });
        }
      }
    } catch (err) {
      if (isInitial) {
        setError('Failed to load contests from backend.');
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    loadContests(true);
    const pollInterval = setInterval(() => {
      loadContests(false);
    }, 10000);
    return () => clearInterval(pollInterval);
  }, []);

  // 2. High-precision Real-time 1-Second Countdown Timer
  useEffect(() => {
    if (!selectedContest?.startTime) return;

    const tick = () => {
      const now = Date.now();
      const startMs = new Date(selectedContest.startTime).getTime();
      const endMs = new Date(selectedContest.endTime).getTime();

      if (now < startMs) {
        // UPCOMING: Countdown to start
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
          isCompleted: false,
        });
      } else if (now < endMs) {
        // ACTIVE: Live now! Countdown to end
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
          isCompleted: false,
        });
      } else {
        // COMPLETED
        setCountdown({
          label: 'Status',
          text: 'Contest Completed',
          isLive: false,
          isUpcoming: false,
          isCompleted: true,
        });
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [selectedContest]);

  // 3. Fetch Leaderboard & setup STOMP WebSocket for real-time live updates
  useEffect(() => {
    if (!selectedContest?.id) return;

    const contestId = selectedContest.id;
    const sessionId = sessionStorage.getItem(`contest_${contestId}_session`) || '';

    const fetchLb = async () => {
      try {
        const data = await getContestLeaderboard(contestId, sessionId);
        if (data) {
          setLeaderboard(data);
        }
      } catch (e) {
        // Fallback
      }
    };

    fetchLb();

    const client = new Client({
      brokerURL: 'ws://localhost:8081/ws',
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        client.subscribe(`/topic/contest/${contestId}/leaderboard`, (message) => {
          if (message.body) {
            try {
              const updated = JSON.parse(message.body);
              setLeaderboard(updated);
            } catch (err) {
              console.error('Failed to parse WebSocket leaderboard', err);
            }
          }
        });
      },
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, [selectedContest]);

  // Handle Joining Contest
  const handleJoinContest = async () => {
    if (!selectedContest) return;

    if (countdown.isUpcoming) {
      alert(`This contest has not started yet. It begins in ${countdown.text}. Please check back when it goes live!`);
      return;
    }

    if (countdown.isCompleted) {
      navigate(`/contests/${selectedContest.id}/leaderboard`);
      return;
    }

    if (!participantName.trim() || !participantEmail.trim()) {
      setShowJoinModal(true);
      return;
    }

    setJoining(true);
    try {
      localStorage.setItem('mentijee_student_name', participantName.trim());
      localStorage.setItem('mentijee_student_email', participantEmail.trim());

      const res = await joinContest(selectedContest.id, {
        participantName: participantName.trim(),
        participantEmail: participantEmail.trim(),
      });

      sessionStorage.setItem(`contest_${selectedContest.id}_session`, res.sessionId);

      if (res.isSubmitted) {
        navigate(`/contests/${selectedContest.id}/result`);
      } else {
        navigate(`/contests/${selectedContest.id}/workspace`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enter contest workspace');
      setShowJoinModal(true);
    } finally {
      setJoining(false);
    }
  };

  const participantSession = selectedContest
    ? sessionStorage.getItem(`contest_${selectedContest.id}_session`)
    : null;

  const realTopList = leaderboard?.top10 && leaderboard.top10.length > 0 ? leaderboard.top10.slice(0, 3) : null;

  return (
    <div className="mj-dashboard-layout">
      {/* 1. Left Vertical Sidebar: Deep Navy Blue (No top navbar) */}
      <StudentSidebar activeItem="contests" />

      {/* 2. Main Contest Area */}
      <main className="mj-dashboard-main">
        <div className="mj-dashboard-content" style={{ paddingTop: '2.5rem' }}>
          {/* Error Alert */}
          {error && (
            <div style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#DC2626',
              padding: '0.85rem 1.25rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Real-Time Contest Hero Banner: Dark Navy Blue */}
          <section className="mj-contest-hero-banner">
            <div className="mj-ch-left">
              <div className="mj-ch-trophy-icon">
                <Trophy size={32} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                  <h1 className="mj-ch-title" style={{ margin: 0 }}>
                    {selectedContest?.title || 'Weekly JEE Contest'}
                  </h1>
                  {countdown.isLive && (
                    <span style={{
                      background: '#DC2626',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      animation: 'pulse 2s infinite'
                    }}>
                      ● LIVE NOW
                    </span>
                  )}
                  {countdown.isUpcoming && (
                    <span style={{
                      background: '#F59E0B',
                      color: '#08245C',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px'
                    }}>
                      UPCOMING
                    </span>
                  )}
                  {countdown.isCompleted && (
                    <span style={{
                      background: '#64748B',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px'
                    }}>
                      COMPLETED
                    </span>
                  )}
                </div>
                <p className="mj-ch-sub">
                  {selectedContest?.description || 'Test your preparation. Compete with the best!'}
                </p>
              </div>
            </div>

            <div className="mj-ch-right">
              {/* Real-time Countdown Badge */}
              <div className="mj-ch-countdown-pill">
                <span className="mj-ch-countdown-label">
                  {countdown.label}
                </span>
                <span className="mj-ch-countdown-val" style={{ fontFamily: 'monospace' }}>
                  {countdown.text}
                </span>
              </div>

              {/* Real-time Contest Button */}
              {countdown.isLive ? (
                <button
                  className="mj-btn mj-btn-royal mj-btn-pill"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1rem', background: '#2563EB' }}
                  onClick={handleJoinContest}
                  disabled={joining}
                >
                  {joining ? 'Entering...' : 'Join Contest'}
                </button>
              ) : countdown.isUpcoming ? (
                <button
                  className="mj-btn mj-btn-outline mj-btn-pill"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '0.95rem', background: 'rgba(255,255,255,0.15)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.3)' }}
                  onClick={() => alert(`Contest will open automatically in ${countdown.text}. Get ready!`)}
                >
                  Starts Soon
                </button>
              ) : (
                <button
                  className="mj-btn mj-btn-royal mj-btn-pill"
                  style={{ padding: '0.85rem 1.85rem', fontSize: '1rem' }}
                  onClick={() => navigate(`/contests/${selectedContest?.id}/leaderboard`)}
                >
                  View Leaderboard
                </button>
              )}

              {/* Giant Golden Trophy Artwork */}
              <img
                src={trophyBannerImg}
                alt="Championship Trophy"
                className="mj-ch-trophy-art"
              />
            </div>
          </section>

          {/* Two-Column Contest Details Section */}
          <div className="mj-contest-columns-grid">
            {/* Left Column: Real Contest Structure */}
            <div className="mj-contest-card">
              <h2 className="mj-card-title">Contest Structure</h2>

              {/* 3 Subject Cards */}
              <div className="mj-structure-subjects-grid">
                {/* Physics */}
                <div className="mj-structure-subject-box">
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#EFF6FF', color: '#2563EB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Atom size={24} />
                  </div>
                  <h3 className="mj-structure-sub-title">Physics</h3>
                  <span className="mj-structure-sub-q">5 Questions</span>
                  {selectedContest?.physicsTopics && (
                    <span style={{ fontSize: '0.72rem', color: '#64748B', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={selectedContest.physicsTopics}>
                      {selectedContest.physicsTopics}
                    </span>
                  )}
                </div>

                {/* Chemistry */}
                <div className="mj-structure-subject-box">
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#EFF6FF', color: '#2563EB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Flame size={24} />
                  </div>
                  <h3 className="mj-structure-sub-title">Chemistry</h3>
                  <span className="mj-structure-sub-q">5 Questions</span>
                  {selectedContest?.chemistryTopics && (
                    <span style={{ fontSize: '0.72rem', color: '#64748B', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={selectedContest.chemistryTopics}>
                      {selectedContest.chemistryTopics}
                    </span>
                  )}
                </div>

                {/* Mathematics */}
                <div className="mj-structure-subject-box">
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px',
                    background: '#ECFDF5', color: '#059669',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Calculator size={24} />
                  </div>
                  <h3 className="mj-structure-sub-title">Mathematics</h3>
                  <span className="mj-structure-sub-q">5 Questions</span>
                  {selectedContest?.mathematicsTopics && (
                    <span style={{ fontSize: '0.72rem', color: '#64748B', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={selectedContest.mathematicsTopics}>
                      {selectedContest.mathematicsTopics}
                    </span>
                  )}
                </div>
              </div>

              {/* Metadata Row Below */}
              <div className="mj-structure-meta-row">
                <div className="mj-structure-meta-item">
                  <span className="mj-meta-label">Total Questions</span>
                  <span className="mj-meta-val">
                    {selectedContest?.totalQuestions || 15}
                  </span>
                </div>

                <div className="mj-structure-meta-item">
                  <span className="mj-meta-label">Duration</span>
                  <span className="mj-meta-val">
                    {selectedContest?.durationMinutes || 60} Minutes
                  </span>
                </div>

                <div className="mj-structure-meta-item">
                  <span className="mj-meta-label">Marking Scheme</span>
                  <span className="mj-meta-val">
                    +{selectedContest?.correctMarks || 4} / -{selectedContest?.negativeMarks || 1}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Leaderboard (Real Backend Data + WebSocket) */}
            <div className="mj-contest-card">
              <div className="mj-leaderboard-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h2 className="mj-card-title" style={{ margin: 0 }}>
                    Live Leaderboard
                  </h2>
                  <span style={{ fontSize: '0.72rem', color: '#10B981', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Wifi size={12} /> Live
                  </span>
                </div>

                {selectedContest && (
                  <Link
                    to={`/contests/${selectedContest.id}/leaderboard`}
                    className="mj-view-all-link"
                  >
                    View All <ArrowRight size={15} />
                  </Link>
                )}
              </div>

              {/* Leaderboard Table with Real Data */}
              {realTopList && realTopList.length > 0 ? (
                <table className="mj-lb-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>Rank</th>
                      <th>User</th>
                      <th>Score / Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {realTopList.map((entry, index) => {
                      const rank = entry.rank || index + 1;
                      const rankBadgeClass =
                        rank === 1 ? 'mj-rank-gold' : rank === 2 ? 'mj-rank-silver' : 'mj-rank-bronze';
                      const initials = entry.participantName
                        ? entry.participantName.charAt(0).toUpperCase()
                        : 'A';

                      return (
                        <tr key={entry.participantName + index} className="mj-lb-row">
                          <td>
                            <span className={`mj-rank-badge ${rankBadgeClass}`}>
                              {rank}
                            </span>
                          </td>
                          <td>
                            <div className="mj-lb-user-cell">
                              <div className="mj-lb-user-avatar">
                                {initials}
                              </div>
                              <span className="mj-lb-user-name">
                                {entry.participantName}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="mj-lb-rating-val">
                              {entry.totalScore !== undefined ? `${entry.totalScore} pts` : entry.rating || (2040 - index * 47)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '2.5rem 1rem',
                  color: '#64748B',
                  background: 'var(--mj-bg)',
                  borderRadius: '12px',
                  border: '1px dashed #CBD5E1'
                }}>
                  <Trophy size={32} style={{ color: '#F59E0B', margin: '0 auto 0.75rem auto' }} />
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#10264F', margin: '0 0 0.35rem 0' }}>
                    Leaderboard Awaiting Submissions
                  </h4>
                  <p style={{ fontSize: '0.85rem', margin: '0 0 1rem 0' }}>
                    Be the first aspirant to complete this contest and claim Rank 1!
                  </p>
                  <button
                    className="mj-btn mj-btn-royal"
                    style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                    onClick={handleJoinContest}
                  >
                    Join Contest Now
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Section: Your Progress Card */}
          <div className="mj-progress-card">
            <div className="mj-progress-header">
              <h3 className="mj-progress-title">Your Progress</h3>
              <span className="mj-progress-label">
                {participantSession ? 'Attempt in Progress' : 'Ready to Start'}
              </span>
            </div>

            <div className="mj-progress-bar-track">
              <div
                className="mj-progress-bar-fill"
                style={{ width: participantSession ? '72%' : '0%' }}
              />
            </div>
          </div>

          {/* Switch Between Contests */}
          {contests.length > 1 && (
            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '1rem' }}>
                All Published Contests ({contests.length})
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                {contests.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedContest(c)}
                    style={{
                      background: selectedContest?.id === c.id ? '#EFF6FF' : '#ffffff',
                      border: selectedContest?.id === c.id ? '2px solid var(--mj-royal)' : '1px solid var(--mj-border-soft)',
                      borderRadius: '12px',
                      padding: '1.25rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '9999px',
                        background: c.dynamicState === 'ACTIVE' ? '#ECFDF5' : c.dynamicState === 'UPCOMING' ? '#FFFBEB' : '#F1F5F9',
                        color: c.dynamicState === 'ACTIVE' ? '#059669' : c.dynamicState === 'UPCOMING' ? '#D97706' : '#64748B'
                      }}>
                        {c.dynamicState}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                        {c.durationMinutes} Mins
                      </span>
                    </div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#10264F', margin: '0 0 0.5rem 0' }}>
                      {c.title}
                    </h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: '#2563EB', fontWeight: 600 }}>
                      <span>{selectedContest?.id === c.id ? 'Currently Selected' : 'View This Contest'}</span>
                      <ChevronRight size={16} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Join Contest Dialog */}
      {showJoinModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(8, 36, 92, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1.5rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '480px',
            width: '100%',
            boxShadow: '0 20px 45px rgba(8, 36, 92, 0.2)',
            border: '1px solid #E2E8F0'
          }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--mj-text-primary)', marginBottom: '0.5rem' }}>
              Enter Contest Examination
            </h3>
            <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              Please confirm your details before starting. The examination timer starts immediately once you enter the workspace.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label className="mj-input-label">Student Name</label>
                <input
                  type="text"
                  className="mj-input"
                  style={{ paddingLeft: '1rem' }}
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="Your Full Name"
                  required
                />
              </div>

              <div>
                <label className="mj-input-label">Email Address</label>
                <input
                  type="email"
                  className="mj-input"
                  style={{ paddingLeft: '1rem' }}
                  value={participantEmail}
                  onChange={(e) => setParticipantEmail(e.target.value)}
                  placeholder="student@example.com"
                  required
                />
              </div>

              <label className="mj-checkbox-label" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={agreedToRules}
                  onChange={(e) => setAgreedToRules(e.target.checked)}
                  style={{ accentColor: 'var(--mj-royal)', cursor: 'pointer' }}
                />
                <span>I understand this is a timed NTA JEE standard examination.</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <button
                className="mj-btn mj-btn-royal"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  setShowJoinModal(false);
                  handleJoinContest();
                }}
                disabled={joining || !agreedToRules}
              >
                {joining ? 'Starting Test...' : 'Start Test Now'}
              </button>
              <button
                className="mj-btn mj-btn-outline"
                onClick={() => setShowJoinModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContestsList;
