const Task = require('../models/Task');

// @desc    Get all tasks with filtering and sorting (scoped to user)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { status, priority, category, search, sortBy } = req.query;
    
    // Always filter by authenticated user
    let query = { user: req.user._id };

    // Filtering by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filtering by priority
    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    // Filtering by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filtering by search term
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Build the query
    let tasksQuery = Task.find(query);

    // Sorting
    if (sortBy) {
      const parts = sortBy.split(':');
      const sortField = parts[0];
      const sortOrder = parts[1] === 'desc' ? -1 : 1;

      if (sortField !== 'priority') {
        tasksQuery = tasksQuery.sort({ [sortField]: sortOrder });
      }
    } else {
      tasksQuery = tasksQuery.sort({ createdAt: -1 });
    }

    let tasks = await tasksQuery;

    // Custom sorting by priority if requested
    if (sortBy && sortBy.startsWith('priority')) {
      const parts = sortBy.split(':');
      const sortOrder = parts[1] === 'desc' ? -1 : 1;
      const priorityWeights = { low: 1, medium: 2, high: 3 };

      tasks.sort((a, b) => {
        const weightA = priorityWeights[a.priority] || 0;
        const weightB = priorityWeights[b.priority] || 0;
        return (weightA - weightB) * sortOrder;
      });
    }

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get single task by ID (scoped to user)
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }
    res.status(200).json(task);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a new task (scoped to user)
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, category, subtasks, dueDate } = req.body;

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      category: category || 'Personal',
      subtasks: subtasks || [],
      dueDate: dueDate || null
    });

    res.status(201).json(task);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: 'Validation Error', errors: messages });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a task (scoped to user)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, category, subtasks, dueDate } = req.body;

    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (category !== undefined) task.category = category;
    if (subtasks !== undefined) task.subtasks = subtasks;
    
    if (dueDate !== undefined) {
      task.dueDate = dueDate || null;
    }

    await task.save();

    res.status(200).json(task);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: 'Validation Error', errors: messages });
    }
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a task (scoped to user)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    await task.deleteOne();
    res.status(200).json({ id: req.params.id, message: 'Task removed successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get task statistics (scoped to user)
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id });
    
    const stats = {
      total: tasks.length,
      completed: 0,
      pending: 0,
      inProgress: 0,
      highPriority: 0,
      mediumPriority: 0,
      lowPriority: 0,
      overdue: 0
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tasks.forEach(task => {
      // Status
      if (task.status === 'completed') {
        stats.completed++;
      } else if (task.status === 'in-progress') {
        stats.inProgress++;
      } else {
        stats.pending++;
      }

      // Priority
      if (task.priority === 'high') {
        stats.highPriority++;
      } else if (task.priority === 'medium') {
        stats.mediumPriority++;
      } else {
        stats.lowPriority++;
      }

      // Overdue
      if (task.status !== 'completed' && task.dueDate) {
        const taskDue = new Date(task.dueDate);
        taskDue.setHours(0, 0, 0, 0);
        if (taskDue < today) {
          stats.overdue++;
        }
      }
    });

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats
};
