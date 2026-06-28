import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Calendar, AlertTriangle, Folder, CheckSquare, Clock } from 'lucide-react';

export const TaskItem = ({ task, onUpdate, onDelete, onEdit }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const isOverdueTask = () => {
    if (task.status === 'completed' || !task.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const handleStatusToggle = () => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    onUpdate(task._id, { status: newStatus });
  };

  const handleSubtaskToggle = (subtaskIndex) => {
    const updatedSubtasks = task.subtasks.map((sub, idx) => 
      idx === subtaskIndex ? { ...sub, isCompleted: !sub.isCompleted } : sub
    );
    
    // Check if all subtasks are completed
    const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every(s => s.isCompleted);
    const updatedFields = { subtasks: updatedSubtasks };
    
    if (allCompleted && task.status !== 'completed') {
      updatedFields.status = 'completed';
    } else if (!allCompleted && task.status === 'completed') {
      updatedFields.status = 'in-progress';
    }
    
    onUpdate(task._id, updatedFields);
  };

  const handleDeleteClick = () => {
    setIsDeleting(true);
    setTimeout(() => {
      onDelete(task._id);
    }, 300);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    });
  };

  const overdue = isOverdueTask();

  // Subtask statistics calculations
  const subtasksCount = task.subtasks ? task.subtasks.length : 0;
  const completedSubtasksCount = task.subtasks ? task.subtasks.filter(s => s.isCompleted).length : 0;
  const subtasksPercentage = subtasksCount > 0 ? Math.round((completedSubtasksCount / subtasksCount) * 100) : 0;

  const calculateTimeRemaining = (dueDateString) => {
    if (!dueDateString) return null;
    
    const now = new Date();
    const due = new Date(dueDateString);
    
    const diffTime = due.getTime() - now.getTime();
    if (diffTime <= 0) {
      return { isOverdue: true, months: 0, weeks: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    
    const totalSeconds = Math.floor(diffTime / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);
    
    let daysLeft = totalDays;
    const months = Math.floor(daysLeft / 30);
    daysLeft %= 30;
    const weeks = Math.floor(daysLeft / 7);
    const days = daysLeft % 7;
    
    const hours = totalHours % 24;
    const minutes = totalMinutes % 60;
    const seconds = totalSeconds % 60;
    
    return {
      isOverdue: false,
      months,
      weeks,
      days,
      hours,
      minutes,
      seconds
    };
  };

  const [timeLeft, setTimeLeft] = useState(() => calculateTimeRemaining(task.dueDate));

  useEffect(() => {
    if (!task.dueDate || task.status === 'completed') {
      setTimeLeft(null);
      return;
    }

    setTimeLeft(calculateTimeRemaining(task.dueDate));

    const interval = setInterval(() => {
      const remaining = calculateTimeRemaining(task.dueDate);
      setTimeLeft(remaining);
      if (remaining && remaining.isOverdue) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [task.dueDate, task.status]);

  const padZero = (num) => String(num).padStart(2, '0');

  return (
    <div className={`task-card glass-panel ${task.status === 'completed' ? 'is-completed' : ''} ${isDeleting ? 'fade-out' : ''}`}>
      <div className="task-card-header">
        <div className="task-title-group">
          <div className="checkbox-wrapper">
            <input
              type="checkbox"
              id={`check-${task._id}`}
              className="checkbox-input"
              checked={task.status === 'completed'}
              onChange={handleStatusToggle}
            />
            <label htmlFor={`check-${task._id}`} className="checkbox-custom"></label>
          </div>
          <span className="task-title-text">{task.title}</span>
        </div>

        <div className="task-actions">
          <button className="btn-icon edit-btn" onClick={() => onEdit(task)} title="Edit Task">
            <Edit2 size={16} />
          </button>
          <button className="btn-icon delete-btn" onClick={handleDeleteClick} title="Delete Task">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Digital Animated Countdown Clock */}
      {timeLeft && (
        <div 
          className="digital-countdown-clock" 
          style={{
            marginLeft: '2.5rem',
            marginBottom: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap'
          }}
        >
          {timeLeft.isOverdue ? (
            <div style={{
              color: '#ef4444',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              padding: '0.35rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <AlertTriangle size={14} /> Overdue
            </div>
          ) : (
            <>
              {/* Months Block */}
              {timeLeft.months > 0 && (
                <>
                  <div className="clock-block">
                    <span className="clock-num">{padZero(timeLeft.months)}</span>
                    <span className="clock-label">Mos</span>
                  </div>
                  <span className="clock-colon">:</span>
                </>
              )}
              
              {/* Weeks Block */}
              {(timeLeft.weeks > 0 || timeLeft.months > 0) && (
                <>
                  <div className="clock-block">
                    <span className="clock-num">{padZero(timeLeft.weeks)}</span>
                    <span className="clock-label">Wks</span>
                  </div>
                  <span className="clock-colon">:</span>
                </>
              )}

              {/* Days Block */}
              <div className="clock-block">
                <span className="clock-num">{padZero(timeLeft.days)}</span>
                <span className="clock-label">Days</span>
              </div>

              <span className="clock-colon">:</span>

              {/* Hours Block */}
              <div className="clock-block">
                <span className="clock-num">{padZero(timeLeft.hours)}</span>
                <span className="clock-label">Hrs</span>
              </div>

              <span className="clock-colon">:</span>

              {/* Minutes Block */}
              <div className="clock-block">
                <span className="clock-num">{padZero(timeLeft.minutes)}</span>
                <span className="clock-label">Min</span>
              </div>

              <span className="clock-colon">:</span>

              {/* Seconds Block */}
              <div className="clock-block pulse-seconds">
                <span className="clock-num" style={{ color: 'var(--accent)' }}>{padZero(timeLeft.seconds)}</span>
                <span className="clock-label">Sec</span>
              </div>
            </>
          )}
        </div>
      )}

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {/* Subtasks checklist section */}
      {subtasksCount > 0 && (
        <div style={{ marginLeft: '2.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'rgba(255, 255, 255, 0.02)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          {/* Subtask progress bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckSquare size={12} style={{ color: 'var(--accent-light)' }} /> Subtasks Progress
            </span>
            <span>{completedSubtasksCount}/{subtasksCount} ({subtasksPercentage}%)</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${subtasksPercentage}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s ease-out' }}></div>
          </div>

          {/* Subtask items list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
            {task.subtasks.map((sub, idx) => (
              <label key={sub._id || idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <input
                  type="checkbox"
                  checked={sub.isCompleted}
                  onChange={() => handleSubtaskToggle(idx)}
                  style={{ accentColor: 'var(--accent)', cursor: 'pointer', width: '13px', height: '13px' }}
                />
                <span style={{ color: sub.isCompleted ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: sub.isCompleted ? 'line-through' : 'none', transition: 'var(--transition-smooth)' }}>
                  {sub.title}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="task-meta">
        {/* Category Badge */}
        <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.03)', color: 'var(--text-secondary)', borderColor: 'var(--border-color)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Folder size={12} style={{ color: 'var(--accent-light)' }} />
          {task.category || 'Personal'}
        </span>

        {/* Status Badge */}
        <span className={`badge badge-status-${task.status}`}>
          {task.status.replace('-', ' ')}
        </span>

        {/* Priority Badge */}
        <span className={`badge badge-priority-${task.priority}`}>
          {task.priority} Priority
        </span>

        {/* Due Date */}
        {task.dueDate && (
          <span className={`meta-date ${overdue ? 'overdue' : ''}`}>
            {overdue ? <AlertTriangle size={14} /> : <Calendar size={14} />}
            <span>Due: {formatDate(task.dueDate)}</span>
            {overdue && <span style={{ marginLeft: '4px' }}>(Overdue)</span>}
          </span>
        )}
      </div>
    </div>
  );
};
