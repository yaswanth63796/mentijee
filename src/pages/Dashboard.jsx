import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Atom, Flame, Calculator, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';
import { usePractice } from '../context/PracticeContext';
import StudentSidebar from '../components/StudentSidebar';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { session, setSubject } = usePractice();

  const subjects = [
    {
      id: 2,
      key: 'physics',
      title: 'Physics',
      tag: 'MECHANICS & ELECTRODYNAMICS',
      color: '#2563EB',
      bgLight: '#EFF6FF',
      icon: <Atom size={28} />,
      desc: 'Mechanics, Thermodynamics, Electromagnetism, Optics & Modern Physics practice modules.',
    },
    {
      id: 3,
      key: 'chemistry',
      title: 'Chemistry',
      tag: 'ORGANIC, INORGANIC & PHYSICAL',
      color: '#7C3AED',
      bgLight: '#F5F3FF',
      icon: <Flame size={28} />,
      desc: 'Physical chemistry calculations, reaction mechanisms, and periodic table trend problems.',
    },
    {
      id: 4,
      key: 'mathematics',
      title: 'Mathematics',
      tag: 'CALCULUS & ALGEBRA',
      color: '#059669',
      bgLight: '#ECFDF5',
      icon: <Calculator size={28} />,
      desc: 'Calculus, Vectors, Probability, Coordinate Geometry, and Advanced Algebra problem sets.',
    },
  ];

  const handleStartSubject = (subjectId) => {
    setSubject(subjectId);
    navigate(`/practice/${subjectId}`);
  };

  return (
    <div className="mj-dashboard-layout">
      {/* 1. Left Vertical Sidebar: Deep Navy Blue (No top navbar) */}
      <StudentSidebar activeItem="practice" />

      {/* 2. Main Content Area */}
      <main className="mj-dashboard-main">
        <div className="mj-dashboard-content" style={{ paddingTop: '2.5rem' }}>
          {/* Section Header */}
          <div className="mj-section-header" style={{ textAlign: 'left', margin: '0 0 2.5rem 0', maxWidth: '850px' }}>
            <div className="mj-section-badge">
              <Sparkles size={14} style={{ marginRight: '4px' }} />
              JEE Practice Arena
            </div>
            <h1 className="mj-section-title">
              Select a Subject to Practice
            </h1>
            <p className="mj-section-desc">
              Choose a subject to begin timed 5-question practice with instant step-by-step evaluation.
            </p>
          </div>

          {/* 3 Subject Cards */}
          <div className="mj-subjects-grid">
            {subjects.map((sub) => {
              const isCompleted = session?.results?.[sub.key]?.completed;
              return (
                <div key={sub.id} className="mj-subject-card">
                  <div>
                    <span
                      className="mj-subject-badge"
                      style={{ background: sub.bgLight, color: sub.color }}
                    >
                      {sub.tag}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        background: isCompleted ? '#ECFDF5' : sub.bgLight,
                        color: isCompleted ? '#059669' : sub.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isCompleted ? <CheckCircle2 size={26} /> : sub.icon}
                      </div>
                      <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: 'var(--mj-text-primary)' }}>
                        {sub.title}
                      </h2>
                    </div>

                    <p style={{ color: 'var(--mj-text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                      {sub.desc}
                    </p>
                  </div>

                  <button
                    className="mj-btn mj-btn-navy"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => handleStartSubject(sub.id)}
                  >
                    {isCompleted ? 'Re-practice Subject' : 'Start Practice'} <ChevronRight size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
