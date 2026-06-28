import React, { useState, useEffect, useCallback } from 'react';
import { CheckSquare, LogOut, X, Sun, Moon, Plus, Folder, FolderOpen, CalendarRange } from 'lucide-react';
import { Stats } from './components/Stats';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { ToastContainer } from './components/Toast';
import { LandingPage } from './components/LandingPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './utils/api';

function AppContent() {
  const { user, loading: authLoading, logout, updateProfile, isDarkMode, toggleColorMode } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    pending: 0,
    overdue: 0
  });
  const [tasksLoading, setTasksLoading] = useState(true);
  const [editTask, setEditTask] = useState(null);
  
  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    sortBy: 'createdAt:desc'
  });

  // Toast Helper
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch tasks
  const loadTasks = useCallback(async (currentFilters) => {
    if (!user) return;
    try {
      setTasksLoading(true);
      const data = await api.getTasks(currentFilters);
      setTasks(data);
    } catch (err) {
      addToast(err.message || 'Failed to fetch tasks', 'error');
    } finally {
      setTasksLoading(false);
    }
  }, [user, addToast]);

  // Fetch stats
  const loadStats = useCallback(async () => {
    if (!user) return;
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, [user]);

  // Load when user changes
  useEffect(() => {
    if (user) {
      loadTasks(filters);
      loadStats();
    } else {
      setTasks([]);
      setEditTask(null);
    }
  }, [user, loadTasks, loadStats]);

  // Debounced/immediate load when filters change
  useEffect(() => {
    if (!user) return;
    const delayDebounce = setTimeout(() => {
      loadTasks(filters);
    }, filters.search ? 300 : 0);

    return () => clearTimeout(delayDebounce);
  }, [filters, loadTasks, user]);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // Create or Update task
  const handleFormSubmit = async (taskData) => {
    try {
      if (editTask) {
        const updatedTask = await api.updateTask(editTask._id, taskData);
        setTasks((prev) => prev.map((t) => (t._id === editTask._id ? updatedTask : t)));
        addToast(`Task "${updatedTask.title}" updated successfully`, 'success');
        setEditTask(null);
      } else {
        const newTask = await api.createTask(taskData);
        if (filters.sortBy === 'createdAt:desc') {
          setTasks((prev) => [newTask, ...prev]);
        } else {
          loadTasks(filters);
        }
        addToast(`Task "${newTask.title}" created successfully`, 'success');
      }
      setIsFormOpen(false); // Close modal on submit
      loadStats();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  // Toggle status checkbox
  const handleUpdateTask = async (id, updatedFields) => {
    try {
      const updatedTask = await api.updateTask(id, updatedFields);
      setTasks((prev) => prev.map((t) => (t._id === id ? updatedTask : t)));
      
      if (updatedFields.status === 'completed') {
        addToast(`Task "${updatedTask.title}" completed!`, 'success');
      } else {
        addToast(`Task "${updatedTask.title}" active`, 'info');
      }
      loadStats();
    } catch (err) {
      addToast(err.message || 'Failed to update task', 'error');
    }
  };

  // Delete task
  const handleDeleteTask = async (id) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      addToast('Task deleted successfully', 'success');
      loadStats();
      if (editTask && editTask._id === id) {
        setEditTask(null);
      }
    } catch (err) {
      addToast(err.message || 'Failed to delete task', 'error');
    }
  };

  const handleEditClick = (task) => {
    setEditTask(task);
    setIsFormOpen(true); // Open modal for editing
  };

  const handleCancelEdit = () => {
    setEditTask(null);
    setIsFormOpen(false);
  };

  // Add category
  const handleAddCategory = async (e) => {
    e.preventDefault();
    const cleanCategory = newCategoryName.trim();
    if (!cleanCategory) return;
    
    if ((user.categories || []).includes(cleanCategory)) {
      addToast('Category already exists!', 'error');
      return;
    }

    try {
      await updateProfile({ categories: [...(user.categories || []), cleanCategory] });
      addToast(`Category "${cleanCategory}" added`, 'success');
      setNewCategoryName('');
    } catch (err) {
      addToast(err.message || 'Failed to add category', 'error');
    }
  };

  // Delete category
  const handleDeleteCategory = async (categoryToDelete) => {
    if ((user.categories || []).length <= 1) {
      addToast('You must have at least one category!', 'error');
      return;
    }

    try {
      const updatedCats = (user.categories || []).filter(c => c !== categoryToDelete);
      await updateProfile({ categories: updatedCats });
      addToast(`Category "${categoryToDelete}" removed`, 'success');
      
      if (filters.category === categoryToDelete) {
        setFilters(prev => ({ ...prev, category: 'all' }));
      }
    } catch (err) {
      addToast(err.message || 'Failed to delete category', 'error');
    }
  };

  // Calculate Weekly completion statistics for clean dashboard display
  const getWeeklyProgress = () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weeklyTasks = tasks.filter(task => {
      const createdDate = new Date(task.createdAt);
      return createdDate >= sevenDaysAgo;
    });

    const totalWeekly = weeklyTasks.length;
    const completedWeekly = weeklyTasks.filter(task => task.status === 'completed').length;
    const percentage = totalWeekly > 0 ? Math.round((completedWeekly / totalWeekly) * 100) : 0;

    return { totalWeekly, completedWeekly, percentage };
  };

  const weeklyStats = getWeeklyProgress();

  if (authLoading) {
    return (
      <div className="loader-container" style={{ minHeight: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  // Not Logged In
  if (!user) {
    return (
      <>
        <div className="bg-blobs">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
        </div>
        <LandingPage onAddToast={addToast} />
        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  return (
    <>
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>

      <div className="app-container">
        {/* Header */}
        <header className="glass-panel app-header">
          <div className="brand-section">
            <div className="brand-logo-container">
              <CheckSquare size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="app-title">TaskFlow</h1>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Welcome, {user.name}</span>
            </div>
          </div>

          {/* Controls & Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            {/* Color Mode Toggle */}
            <button 
              onClick={toggleColorMode} 
              className="btn-icon" 
              style={{ 
                background: 'rgba(255,255,255,0.03)', 
                border: '1px solid var(--border-color)', 
                padding: '0.45rem', 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px'
              }}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={16} style={{ color: '#fbbf24' }} /> : <Moon size={16} style={{ color: '#475569' }} />}
            </button>

            <button onClick={logout} className="btn" style={{ background: 'var(--color-high-glow)', color: 'var(--color-high)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'inline-flex', gap: '4px' }}>
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </header>



        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Motivation Weekly Progress Bar */}
          <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarRange size={16} style={{ color: 'var(--accent)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Weekly Progress:</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, maxWidth: '400px' }}>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${weeklyStats.percentage}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
                    borderRadius: '3px',
                    transition: 'width 0.5s ease-out'
                  }}
                />
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{weeklyStats.percentage}%</span>
            </div>
          </div>

          {/* Main Task List Workspace Grid */}
          <div className="workspace-grid-three-col">
            {/* Sidebar Folder Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <button 
                onClick={() => {
                  setEditTask(null);
                  setIsFormOpen(true);
                }}
                className="btn btn-primary btn-block"
                style={{ display: 'flex', gap: '8px', padding: '1rem' }}
              >
                <Plus size={18} /> New Task
              </button>

              <div className="glass-panel" style={{ padding: '1.25rem 1rem' }}>
                <h3 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.75rem' }}>
                  Projects / Categories
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div className={`category-item-container ${filters.category === 'all' ? 'active' : ''}`}>
                    <button
                      onClick={() => handleFilterChange({ category: 'all' })}
                      className="category-btn"
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FolderOpen size={16} /> All Tasks
                      </span>
                    </button>
                  </div>

                  {(user.categories || []).map((cat) => (
                    <div 
                      key={cat}
                      className={`category-item-container ${filters.category === cat ? 'active' : ''}`}
                    >
                      <button
                        onClick={() => handleFilterChange({ category: cat })}
                        className="category-btn"
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Folder size={16} /> {cat}
                        </span>
                      </button>

                      <button 
                        onClick={() => handleDeleteCategory(cat)} 
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: '0.2rem' }}
                        title="Delete Project Category"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="New project..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.45rem 0.75rem', borderRadius: '8px' }}>
                    <Plus size={14} />
                  </button>
                </form>
              </div>
            </div>

            {/* Tasks listing cards */}
            <TaskList
              tasks={tasks}
              loading={tasksLoading}
              filters={filters}
              categories={user.categories || []}
              onFilterChange={handleFilterChange}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditClick}
            />

            {/* Circular Progress Ring Stats Sidebar Panel (Right Column) */}
            <div className="stats-sidebar-wrapper">
              <Stats stats={stats} tasks={tasks} />
            </div>
          </div>
        </div>

        {/* Floating Modal Overlay Form */}
        {isFormOpen && (
          <div className="modal-overlay" onClick={(e) => {
            if (e.target.classList.contains('modal-overlay')) {
              handleCancelEdit();
            }
          }}>
            <div className="modal-content">
              <TaskForm
                onSubmit={handleFormSubmit}
                editTask={editTask}
                onCancelEdit={handleCancelEdit}
                categories={user.categories || []}
              />
            </div>
          </div>
        )}

        {/* Floating alerts */}
        <ToastContainer toasts={toasts} removeToast={removeToast} />

        {/* Footer */}
        <footer className="app-footer">
          <p>&copy; {new Date().getFullYear()} TaskFlow TaskBoard. Customizable glassmorphic MERN stack application.</p>
        </footer>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
