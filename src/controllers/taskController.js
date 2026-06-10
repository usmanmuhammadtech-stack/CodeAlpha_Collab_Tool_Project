const Task = require('../models/Task');

// ================================
// CREATE - Naya task banana
// ================================
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, label, dueDate, assignee } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      label,
      dueDate,
      assignee,
      project: req.params.projectId,
      createdBy: req.user._id
    });

    // Real time update
    const io = req.app.get('io');
    io.to(req.params.projectId).emit('task_created', task);

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// GET ALL - Project ki saari tasks
// ================================
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// GET ONE - Ek task ki detail
// ================================
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('comments.user', 'name email avatar');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// UPDATE - Task update karna
// ================================
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('assignee', 'name email avatar');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Real time update
    const io = req.app.get('io');
    io.to(task.project.toString()).emit('task_updated', task);

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// DELETE - Task delete karna
// ================================
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Real time update
    const io = req.app.get('io');
    io.to(task.project.toString()).emit('task_deleted', { id: req.params.id });

    return res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// ADD COMMENT - Task par comment
// ================================
const addComment = async (req, res) => {
  try {
    const { body } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.comments.push({ user: req.user._id, body });
    await task.save();

    await task.populate('comments.user', 'name email avatar');

    // Real time update
    const io = req.app.get('io');
    io.to(task.project.toString()).emit('comment_added', {
      taskId: task._id,
      comment: task.comments[task.comments.length - 1]
    });

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  addComment
};