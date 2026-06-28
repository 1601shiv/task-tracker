import React from 'react';
import { TaskItem } from './TaskItem';
import { Search, SlidersHorizontal, Download, CalendarCheck } from 'lucide-react';

export const TaskList = ({
  tasks,
  loading,
  filters,
  categories = [],
  onFilterChange,
  onUpdateTask,
  onDeleteTask,
  onEditTask
}) => {
  const handleSearchChange = (e) => {
    onFilterChange({ search: e.target.value });
  };

  const handleStatusChange = (e) => {
    onFilterChange({ status: e.target.value });
  };

  const handlePriorityChange = (e) => {
    onFilterChange({ priority: e.target.value });
  };

  const handleCategoryChange = (e) => {
    onFilterChange({ category: e.target.value });
  };

  const handleSortChange = (e) => {
    onFilterChange({ sortBy: e.target.value });
  };

  // Export to CSV
  const exportToCSV = () => {
    if (tasks.length === 0) return;
    
    const headers = ['Title', 'Description', 'Status', 'Priority', 'Category', 'Due Date', 'Created At'];
    
    const rows = tasks.map(task => [
      `"${task.title.replace(/"/g, '""')}"`,
      `"${(task.description || '').replace(/"/g, '""')}"`,
      task.status,
      task.priority,
      task.category || 'Personal',
      task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : 'None',
      new Date(task.createdAt).toISOString().split('T')[0]
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "taskflow_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to iCal (.ics) for Google Calendar/Outlook/Apple Calendar
  const exportToICS = () => {
    const datedTasks = tasks.filter(task => task.dueDate);
    if (datedTasks.length === 0) {
      alert("No tasks with due dates found to export to calendar!");
      return;
    }

    let icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TaskFlow//Task Tracker Calendar//EN',
      'CALSCALE:GREGORIAN'
    ];

    datedTasks.forEach(task => {
      const date = new Date(task.dueDate);
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      const dateStr = `${year}${month}${day}`;

      icsLines.push('BEGIN:VEVENT');
      icsLines.push(`UID:${task._id}@taskflow.com`);
      icsLines.push(`DTSTAMP:${dateStr}T000000Z`);
      icsLines.push(`DTSTART;VALUE=DATE:${dateStr}`);
      icsLines.push(`SUMMARY:${task.title}`);
      icsLines.push(`DESCRIPTION:${(task.description || '').replace(/\n/g, '\\n')}`);
      icsLines.push(`CATEGORIES:${task.category || 'Personal'}`);
      icsLines.push('STATUS:' + (task.status === 'completed' ? 'COMPLETED' : 'NEEDS-ACTION'));
      icsLines.push('END:VEVENT');
    });

    icsLines.push('END:VCALENDAR');
    const icsContent = icsLines.join('\r\n');
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "taskflow_calendar.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="dashboard-main">
      {/* Controls & Filter Bar */}
      <div className="glass-panel controls-panel">
        <div className="controls-grid" style={{ marginBottom: '1rem' }}>
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={handleSearchChange}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <select
              className="form-select"
              value={filters.status}
              onChange={handleStatusChange}
              aria-label="Filter by Status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <select
              className="form-select"
              value={filters.priority}
              onChange={handlePriorityChange}
              aria-label="Filter by Priority"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <select
              className="form-select"
              value={filters.category}
              onChange={handleCategoryChange}
              aria-label="Filter by Category"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort & Integrations Actions Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div className="form-group" style={{ marginBottom: 0, minWidth: '180px' }}>
            <select
              className="form-select"
              value={filters.sortBy}
              onChange={handleSortChange}
              aria-label="Sort Tasks"
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="dueDate:asc">Due Date (Earliest)</option>
              <option value="dueDate:desc">Due Date (Latest)</option>
              <option value="priority:desc">Priority (High to Low)</option>
              <option value="priority:asc">Priority (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Cards Container */}
      <div className="tasks-list-container">
        {loading ? (
          <div className="loader-container">
            <div className="spinner"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="glass-panel empty-state">
            <div className="empty-state-icon">
              <SlidersHorizontal size={28} />
            </div>
            <h3>No Tasks Found</h3>
            <p>
              {filters.search || filters.status !== 'all' || filters.priority !== 'all' || filters.category !== 'all'
                ? 'Try adjusting your filters or search query.'
                : 'Create your first task using the form on the left!'}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
            />
          ))
        )}
      </div>
    </div>
  );
};
