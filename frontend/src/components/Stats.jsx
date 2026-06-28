import React from 'react';
import { Layers, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export const Stats = ({ stats, tasks = [] }) => {
  const {
    total = 0,
    completed = 0,
    inProgress = 0,
    pending = 0,
    overdue = 0
  } = stats || {};

  // Calculate subtask-aware aggregate completion progress
  const getSubtaskAggregateProgress = () => {
    if (tasks.length === 0) return 0;
    
    let totalProgress = 0;
    tasks.forEach(task => {
      if (task.status === 'completed') {
        totalProgress += 100;
      } else {
        const subCount = task.subtasks ? task.subtasks.length : 0;
        if (subCount === 0) {
          totalProgress += task.status === 'in-progress' ? 50 : 0; // 50% for in-progress, 0% for pending
        } else {
          const compCount = task.subtasks.filter(s => s.isCompleted).length;
          totalProgress += (compCount / subCount) * 100;
        }
      }
    });
    
    return Math.round(totalProgress / tasks.length);
  };

  const completionPercentage = getSubtaskAggregateProgress();

  // Circle geometry for circular chart
  const circleRadius = 40;
  const strokeCircumference = 2 * Math.PI * circleRadius; // ~251.33
  const strokeDashoffset = strokeCircumference - (strokeCircumference * completionPercentage) / 100;

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'fit-content' }}>
      
      {/* Title */}
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', margin: 0 }}>
          Completion Status
        </h3>
      </div>

      {/* Circular Donut Progress Ring */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: '120px', margin: '0.5rem 0' }}>
        <svg width="110" height="110" viewBox="0 0 100 100">
          {/* Background circle ring */}
          <circle
            cx="50"
            cy="50"
            r={circleRadius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.03)"
            strokeWidth="7"
          />
          {/* Active completion progress ring */}
          <circle
            cx="50"
            cy="50"
            r={circleRadius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="7"
            strokeDasharray={strokeCircumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: 'drop-shadow(0 0 4px rgba(var(--theme-primary), 0.35))'
            }}
          />
        </svg>
        {/* Centered text percentages */}
        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '1.35rem', fontWeight: 850, letterSpacing: '-0.5px' }}>{completionPercentage}%</span>
          <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>Progress</span>
        </div>
      </div>

      {/* Vertical Stats breakdown rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', fontSize: '0.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <Layers size={14} style={{ color: 'var(--accent)' }} /> Total Tasks
          </span>
          <span style={{ fontWeight: 700 }}>{total}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', fontSize: '0.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={14} style={{ color: '#10b981' }} /> Completed
          </span>
          <span style={{ fontWeight: 700, color: '#10b981' }}>{completed}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', fontSize: '0.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <Clock size={14} style={{ color: '#f59e0b' }} /> Pending
          </span>
          <span style={{ fontWeight: 700, color: '#f59e0b' }}>{pending + inProgress}</span>
        </div>

        {overdue > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', fontSize: '0.9rem', borderTop: '1px solid rgba(239, 68, 68, 0.1)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontWeight: 600 }}>
              <AlertTriangle size={14} /> Overdue
            </span>
            <span style={{ fontWeight: 700, color: '#ef4444' }}>{overdue}</span>
          </div>
        )}
      </div>

    </div>
  );
};
