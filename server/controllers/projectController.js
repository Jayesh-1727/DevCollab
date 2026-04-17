const Project = require("../models/Project");
const User = require("../models/User");
const Task = require("../models/Task");
const ActivityLog = require("../models/ActivityLog");
const ChatMessage = require("../models/ChatMessage");
const logActivity = require("../utils/logActivity");

// ===============================
// Create Project
// ===============================
exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    const io = req.app.get("io");

    await logActivity(
      project._id,
      req.user._id,
      "PROJECT_CREATED",
      `${req.user.name} created the project`,
      io,
    );

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// Get User Projects
// ===============================
exports.getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      members: req.user._id,
    }).populate("owner", "name email");

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// Invite Member
// ===============================
exports.inviteMember = async (req, res) => {
  try {
    const { email } = req.body;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    if (!project) return res.status(404).json({ message: "Project not found" });

    // Only owner can invite
    if (project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only owner can invite members" });

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    if (project.members.includes(userToAdd._id))
      return res.status(400).json({ message: "User already a member" });

    project.members.push(userToAdd._id);
    await project.save();

    // 🔥 Log Activity
    await logActivity(
      project._id,
      req.user._id,
      "MEMBER_INVITED",
      `${req.user.name} invited ${userToAdd.name}`,
    );

    // 🔥 Log Activity
    await logActivity(
      project._id,
      req.user._id,
      "MEMBER_INVITED",
      `${req.user.name} invited ${userToAdd.name}`,
    );

    const io = req.app.get("io");
    io.to(project._id.toString()).emit("newActivity");

    res.json({ message: "Member added successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// Get Single Project
// ===============================
exports.getSingleProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) return res.status(404).json({ message: "Project not found" });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// Get Project Activity Logs
// ===============================
exports.getProjectLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find({
      project: req.params.id,
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      project: req.params.id,
    })
      .populate("user", "name")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const count = await ActivityLog.countDocuments({
      project: req.params.id,
      readBy: { $ne: req.user._id },
    });

    res.json({ unread: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markLogsAsRead = async (req, res) => {
  try {
    await ActivityLog.updateMany(
      {
        project: req.params.id,
        readBy: { $ne: req.user._id },
      },
      {
        $push: { readBy: req.user._id },
      },
    );

    res.json({ message: "Logs marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: "Project not found" });

    // Only owner can delete
    if (project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only owner can delete project" });

    // Delete related data
    await Task.deleteMany({ project: project._id });
    await ActivityLog.deleteMany({ project: project._id });
    await ChatMessage.deleteMany({ project: project._id });

    await project.deleteOne();

    // Emit real-time delete event
    const io = req.app.get("io");
    io.to(project._id.toString()).emit("projectDeleted");

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
