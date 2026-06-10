const Project = require('../models/Project');

// ================================
// CREATE - Naya project banana
// ================================
const createProject = async (req, res) => {
  try {
    const { name, description, color } = req.body;

    const project = await Project.create({
      name,
      description,
      color,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'owner' }]
    });

    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// GET ALL - Apne saare projects
// ================================
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      'members.user': req.user._id
    }).populate('owner', 'name email');

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// GET ONE - Ek project ki detail
// ================================
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// UPDATE - Project update karna
// ================================
const updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// DELETE - Project delete karna
// ================================
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================================
// ADD MEMBER - Project mein member add karna
// ================================
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Pehle check karo member already hai ya nahi
    const alreadyMember = project.members.find(
      m => m.user.toString() === userId
    );
    if (alreadyMember) {
      return res.status(400).json({ message: 'User already a member' });
    }

    project.members.push({ user: userId, role: 'member' });
    await project.save();

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember
};

