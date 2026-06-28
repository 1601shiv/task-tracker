import React, { useState, useEffect } from 'react';
import { AuthPanel } from './AuthPanel';
import { 
  Clock, 
  Layers, 
  CheckSquare, 
  Sparkles, 
  ArrowRight, 
  X, 
  Zap, 
  AlertTriangle 
} from 'lucide-react';

const MockDashboard = () => {
  const [seconds, setSeconds] = useState(59);
  const [progress, setProgress] = useState(65);
  
  // Real-time ticking ticks for seconds and progress bars
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => (prev > 0 ? prev - 1 : 59));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setProgress(prev => (prev < 100 ? prev + 1 : 40));
    }, 250);
    return () => clearInterval(progressTimer);
  }, []);

  const padZero = (num) => String(num).padStart(2, '0');

  return (
    <div className="mock-dashboard-container" style={{
      padding: '2rem 1.5rem',
      background: 'linear-gradient(180deg, rgba(10, 13, 22, 0.45) 0%, rgba(13, 18, 30, 0.6) 100%)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.05)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 50px rgba(var(--theme-primary), 0.12)',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Glow background highlight */}
      <div style={{
        position: 'absolute',
        top: '-50px',
        right: '-50px',
        width: '150px',
        height: '150px',
        borderRadius: '50%',
        background: 'rgba(var(--theme-primary), 0.1)',
        filter: 'blur(40px)',
        pointerEvents: 'none'
      }}></div>

      {/* Top Header Mock Control Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></div>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></div>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '6px', fontWeight: 700, letterSpacing: '0.5px' }}>TaskFlow Workspace</span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <div style={{ width: '24px', height: '6px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)' }}></div>
          <div style={{ width: '12px', height: '6px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)' }}></div>
        </div>
      </div>

      {/* 3-Column Mockup Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        
        {/* Card 1: Interactive Ticking Countdown */}
        <div className="mock-card card-float-1" style={{
          background: 'rgba(255,255,255,0.01)',
          border: '1px solid rgba(255,255,255,0.04)',
          borderRadius: '12px',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
          alignItems: 'flex-start'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-high)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'rgba(239, 68, 68, 0.08)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>High Priority</span>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444' }}></div>
          </div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 750, margin: 0 }}>Design System Overhaul</h4>
          
          {/* Mock Digital Clock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div className="clock-block" style={{ padding: '0.2rem 0.35rem', minWidth: '34px' }}>
              <span className="clock-num" style={{ fontSize: '0.75rem' }}>00</span>
              <span className="clock-label" style={{ fontSize: '0.45rem' }}>Mos</span>
            </div>
            <span className="clock-colon" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>:</span>
            <div className="clock-block" style={{ padding: '0.2rem 0.35rem', minWidth: '34px' }}>
              <span className="clock-num" style={{ fontSize: '0.75rem' }}>02</span>
              <span className="clock-label" style={{ fontSize: '0.45rem' }}>Days</span>
            </div>
            <span className="clock-colon" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>:</span>
            <div className="clock-block" style={{ padding: '0.2rem 0.35rem', minWidth: '34px' }}>
              <span className="clock-num" style={{ fontSize: '0.75rem' }}>14</span>
              <span className="clock-label" style={{ fontSize: '0.45rem' }}>Hrs</span>
            </div>
            <span className="clock-colon" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>:</span>
            <div className="clock-block pulse-seconds" style={{ padding: '0.2rem 0.35rem', minWidth: '34px' }}>
              <span className="clock-num" style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>{padZero(seconds)}</span>
              <span className="clock-label" style={{ fontSize: '0.45rem' }}>Sec</span>
            </div>
          </div>
        </div>

        {/* Card 2: Interactive Subtask checklist */}
        <div className="mock-card card-float-2" style={{
          background: 'rgba(255,255,255,0.01)',
          border: '1px solid rgba(255,255,255,0.04)',
          borderRadius: '12px',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
          alignItems: 'flex-start'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-progress)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'rgba(6, 182, 212, 0.08)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>In Progress</span>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06b6d4' }}></div>
          </div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 750, margin: 0 }}>Sync Database Pipelines</h4>

          {/* Subtask checklist progress animation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-secondary)', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
              <span>Migration progress</span>
              <span style={{ fontWeight: 700 }}>{progress}%</span>
            </div>
            <div style={{ width: '100%', height: '3px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.2s ease-out' }}></div>
            </div>
          </div>
        </div>

        {/* Card 3: Completion Donut Chart */}
        <div className="mock-card card-float-3" style={{
          background: 'rgba(255,255,255,0.01)',
          border: '1px solid rgba(255,255,255,0.04)',
          borderRadius: '12px',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.65rem',
          boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
          justifyContent: 'center'
        }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '64px', width: '64px' }}>
            <svg width="60" height="60" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="9" />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="9"
                strokeDasharray="251.3"
                strokeDashoffset={251.3 - (251.3 * progress) / 100}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 0.2s ease-out' }}
              />
            </svg>
            <div style={{ position: 'absolute', fontSize: '0.8rem', fontWeight: 855 }}>{progress}%</div>
          </div>
          <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>Completion Rate</span>
        </div>

      </div>
    </div>
  );
};

export const LandingPage = ({ onAddToast }) => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflowX: 'hidden' }}>
      
      {/* 1. Header Navigation */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '1.25rem 2rem', 
        maxWidth: '1200px', 
        width: '100%', 
        margin: '0 auto',
        borderBottom: '1px solid rgba(255, 255, 255, 0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-logo-container" style={{ width: '38px', height: '38px' }}>
            <CheckSquare size={20} strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px' }}>TaskFlow</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button 
            onClick={() => setIsAuthOpen(true)}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--text-secondary)', 
              fontWeight: 600, 
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)'
            }}
            className="hover-bright"
          >
            Sign In
          </button>
          <button 
            onClick={() => setIsAuthOpen(true)}
            className="btn btn-primary"
            style={{ 
              padding: '0.5rem 1.25rem', 
              fontSize: '0.85rem', 
              borderRadius: '8px'
            }}
          >
            Get Started
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4rem', padding: '4rem 1.5rem 6rem' }}>
        
        <div style={{ 
          maxWidth: '800px', 
          margin: '0 auto', 
          textAlign: 'center', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1.5rem',
          alignItems: 'center'
        }}>
          {/* Sparkle badge */}
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '6px', 
            background: 'rgba(var(--theme-primary), 0.08)', 
            border: '1px solid rgba(var(--theme-primary), 0.15)', 
            color: 'var(--accent)', 
            padding: '0.35rem 0.85rem', 
            borderRadius: '30px', 
            fontSize: '0.75rem', 
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            <Sparkles size={12} /> Next-Gen Productivity
          </div>

          <h1 style={{ 
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', 
            fontWeight: 850, 
            letterSpacing: '-1.5px', 
            lineHeight: 1.1,
            background: 'linear-gradient(135deg, #ffffff 40%, rgba(var(--theme-primary), 0.7) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Elevate Your Work.<br />Ticking in Real-Time.
          </h1>

          <p style={{ 
            fontSize: 'clamp(1rem, 2vw, 1.2rem)', 
            color: 'var(--text-secondary)', 
            lineHeight: 1.6, 
            maxWidth: '620px',
            margin: '0 auto'
          }}>
            An elegant task workspace scoped with live ticking digital countdown clocks, subtask checklist engines, and interactive folder analytics.
          </p>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button 
              onClick={() => setIsAuthOpen(true)}
              className="btn btn-primary"
              style={{ padding: '0.8rem 2rem' }}
            >
              Get Started for Free <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* 3. Interactive Animated Mockup Workspace */}
        <div style={{ 
          maxWidth: '900px', 
          width: '100%', 
          margin: '0 auto',
          position: 'relative',
          perspective: '1000px'
        }}>
          <div className="hero-mockup-wrapper" style={{
            transform: 'rotateX(6deg) translateY(0px)',
            transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 50px rgba(var(--theme-primary), 0.15)'
          }}>
            <MockDashboard />
          </div>
        </div>

        {/* 4. Features Section */}
        <section style={{ 
          maxWidth: '1100px', 
          width: '100%', 
          margin: '2rem auto 0',
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem' 
        }}>
          
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '10px', 
              background: 'rgba(6, 182, 212, 0.08)', 
              border: '1px solid rgba(6, 182, 212, 0.15)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#06b6d4'
            }}>
              <Clock size={20} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Digital Ticking Clocks</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Live real-time count downs that pulse and track months, weeks, days, hours, and seconds until the deadline.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '10px', 
              background: 'rgba(16, 185, 129, 0.08)', 
              border: '1px solid rgba(16, 185, 129, 0.15)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#10b981'
            }}>
              <CheckSquare size={20} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Subtask Checklist</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Add multiple items to each card. Checking all subtasks automatically triggers task completion.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '10px', 
              background: 'rgba(124, 58, 237, 0.08)', 
              border: '1px solid rgba(124, 58, 237, 0.15)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#7c3aed'
            }}>
              <Layers size={20} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Interactive Folder Scopes</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Group tasks by custom project categories. Tap folders to instantly filter and scope your current list.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '10px', 
              background: 'rgba(245, 158, 11, 0.08)', 
              border: '1px solid rgba(245, 158, 11, 0.15)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#f59e0b'
            }}>
              <Zap size={20} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Live Progress Rings</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              The circular telemetry stats ring calculates subtask-level completeness ratios in real-time.
            </p>
          </div>

        </section>

      </main>

      {/* 5. Footer */}
      <footer style={{ 
        padding: '2rem 1.5rem', 
        borderTop: '1px solid rgba(255, 255, 255, 0.03)',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.8rem'
      }}>
        &copy; {new Date().getFullYear()} TaskFlow Inc. Built for high-performance builders.
      </footer>

      {/* 6. Frosted Glass Auth Modal Popup */}
      {isAuthOpen && (
        <div 
          className="modal-overlay" 
          onClick={(e) => {
            if (e.target.classList.contains('modal-overlay')) {
              setIsAuthOpen(false);
            }
          }}
        >
          <div className="modal-content" style={{ maxWidth: '420px', animation: 'modalScaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
            <button 
              onClick={() => setIsAuthOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '0.35rem',
                borderRadius: '50%',
                display: 'flex',
                zIndex: 10
              }}
              className="cancel-edit-btn"
            >
              <X size={16} />
            </button>
            <AuthPanel onAddToast={onAddToast} />
          </div>
        </div>
      )}

    </div>
  );
};
