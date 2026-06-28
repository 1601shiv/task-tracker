import React, { useState, useEffect } from 'react';
import { Plus, Save, RotateCcw, AlertTriangle, X, CheckSquare } from 'lucide-react';

export const TaskForm = ({ onSubmit, editTask, onCancelEdit, categories = [] }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Personal');
  const [dueDate, setDueDate] = useState('');
  
  // Subtask states
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (categories.length > 0 && !editTask) {
      setCategory(categories[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories.length, editTask]);

  useEffect(() => {
    if (editTask) {
      setTitle(editTask.title || '');
      setDescription(editTask.description || '');
      setStatus(editTask.status || 'pending');
      setPriority(editTask.priority || 'medium');
      setCategory(editTask.category || (categories[0] || 'Personal'));
      setSubtasks(editTask.subtasks || []);
      if (editTask.dueDate) {
        const dateObj = new Date(editTask.dueDate);
        // Format to YYYY-MM-DD in local time zone
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        setDueDate(`${year}-${month}-${day}`);
      } else {
        setDueDate('');
      }
      setErrors({});
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editTask?._id]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStatus('pending');
    setPriority('medium');
    setCategory(categories[0] || 'Personal');
    setSubtasks([]);
    setNewSubtaskTitle('');
    setDueDate('');
    setErrors({});
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    const cleanTitle = newSubtaskTitle.trim();
    if (!cleanTitle) return;
    setSubtasks([...subtasks, { title: cleanTitle, isCompleted: false }]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (index) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters long';
    } else if (title.trim().length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }

    if (description.length > 1000) {
      newErrors.description = 'Description cannot exceed 1000 characters';
    }

    // Allow all due dates (including past/today) to prevent save issues on overdue tasks

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      category,
      subtasks,
      dueDate: dueDate || null
    };

    onSubmit(taskData);
    
    if (!editTask) {
      resetForm();
    }
  };

  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="glass-panel form-wrapper">
      <div className="form-header">
        <h2>{editTask ? 'Edit Task' : 'Create New Task'}</h2>
        {editTask && (
          <button className="cancel-edit-btn" onClick={onCancelEdit} title="Cancel Editing">
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="task-title">Title *</label>
          <input
            id="task-title"
            type="text"
            className="form-input"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors({ ...errors, title: '' });
            }}
          />
          {errors.title && (
            <span className="validation-error">
              <AlertTriangle size={12} style={{ display: 'inline', marginRight: '4px' }} />
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            className="form-textarea"
            placeholder="Add some details about the task..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors({ ...errors, description: '' });
            }}
          />
          {errors.description && (
            <span className="validation-error">
              <AlertTriangle size={12} style={{ display: 'inline', marginRight: '4px' }} />
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="task-status">Status</label>
            <select
              id="task-status"
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="task-category">Category</label>
            <select
              id="task-category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              {categories.length === 0 && <option value="Personal">Personal</option>}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="task-duedate">Due Date</label>
            <input
              id="task-duedate"
              type="date"
              className="form-input"
              min={getTodayString()}
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (errors.dueDate) setErrors({ ...errors, dueDate: '' });
              }}
            />
          </div>
        </div>
        {errors.dueDate && (
          <span className="validation-error" style={{ marginTop: '-0.5rem' }}>
            <AlertTriangle size={12} style={{ display: 'inline', marginRight: '4px' }} />
            {errors.dueDate}
          </span>
        )}

        {/* Subtasks checklist generator widget */}
        <div className="form-group" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.25rem' }}>
            <CheckSquare size={12} style={{ color: 'var(--accent-light)' }} /> Subtasks
          </label>
          
          {/* Subtask input field */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Add checklist item..."
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask(e);
                }
              }}
              style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
            />
            <button 
              type="button" 
              onClick={handleAddSubtask} 
              className="btn btn-primary" 
              style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Subtasks checklist queue */}
          {subtasks.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '110px', overflowY: 'auto', background: 'rgba(0,0,0,0.1)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              {subtasks.map((sub, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-primary)', textDecoration: sub.isCompleted ? 'line-through' : 'none', opacity: sub.isCompleted ? 0.6 : 1 }}>
                    • {sub.title}
                  </span>
                  <button 
                    type="button" 
                    onClick={() => handleRemoveSubtask(index)} 
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                    title="Remove subtask"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }}>
          {editTask ? (
            <>
              <Save size={18} /> Save Changes
            </>
          ) : (
            <>
              <Plus size={18} /> Add Task
            </>
          )}
        </button>
      </form>
    </div>
  );
};
