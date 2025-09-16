const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect, adminOnly } = require('../middleware/auth');

// Create Task
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, dueDate, priority, assignedTo } = req.body;
    if (!title) return res.status(400).json({ msg: 'Title is required' });

    const task = new Task({
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority || 'low',
      createdBy: req.user._id,
      assignedTo: assignedTo || null
    });
    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get Tasks with pagination & filtering
// Query: page, limit, status, priority, assigned (boolean)
router.get('/', protect, async (req, res) => {
  try {
    let { page = 1, limit = 10, status, priority, assigned } = req.query;
    page = parseInt(page); limit = parseInt(limit);

    const filter = {};

    // By default: show tasks the user created or tasks assigned to them (unless admin)
    if (req.user.role !== 'admin') {
      filter.$or = [{ createdBy: req.user._id }, { assignedTo: req.user._id }];
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assigned === 'true') filter.assignedTo = { $ne: null };
    if (assigned === 'false') filter.assignedTo = null;

    const total = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ dueDate: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      page, limit, totalPages: Math.ceil(total / limit), total,
      tasks
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get Task Details
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // If not admin, ensure user is creator or assignee
    if (req.user.role !== 'admin' && !task.createdBy._id.equals(req.user._id) && !(task.assignedTo && task.assignedTo._id.equals(req.user._id)))
      return res.status(403).json({ msg: 'Access denied' });

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Update Task (edit)
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Permission: creator or admin
    if (req.user.role !== 'admin' && !task.createdBy.equals(req.user._id))
      return res.status(403).json({ msg: 'Only creator or admin can edit' });

    const { title, description, dueDate, priority, assignedTo } = req.body;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    if (priority) task.priority = priority;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;

    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});


const mongoose = require('mongoose');

router.delete('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: 'Invalid Task ID' });
    }

    // Find task
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Check permission
    if (req.user.role !== 'admin' && !task.createdBy.equals(req.user._id)) {
      return res.status(403).json({ msg: 'Only creator or admin can delete' });
    }

    // Delete task (use deleteOne instead of remove)
    await Task.deleteOne({ _id: id });

    res.json({ msg: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete task error:', err.message);
    res.status(500).json({ msg: 'Server error while deleting task' });
  }
});





// Update Status (mark completed/pending)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'completed' or 'pending'
    if (!['completed','pending'].includes(status)) return res.status(400).json({ msg: 'Invalid status' });

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Allow assigned user, creator, or admin to update status
    const allowed = req.user.role === 'admin' ||
      task.createdBy.equals(req.user._id) ||
      (task.assignedTo && task.assignedTo.equals(req.user._id));
    if (!allowed) return res.status(403).json({ msg: 'Not allowed to change status' });

    task.status = status;
    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Assign Task (admin or creator can assign)
router.patch('/:id/assign', protect, async (req, res) => {
  try {
    const { assignedTo } = req.body; // userId or null
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    if (req.user.role !== 'admin' && !task.createdBy.equals(req.user._id))
      return res.status(403).json({ msg: 'Only creator or admin can assign' });

    task.assignedTo = assignedTo || null;
    await task.save();
    const populated = await Task.findById(task._id).populate('assignedTo','name email');
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
