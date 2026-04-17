const Task = require("../models/Task");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");
const ActivityLog = require("../models/ActivityLog");

// Create Task
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;
    const projectId = req.params.projectId;

    const project = await Project.findById(projectId);

    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.members.includes(req.user._id))
      return res.status(403).json({ message: "Not authorized" });

    // Ensure assigned user is project member
    if (assignedTo && !project.members.includes(assignedTo))
      return res.status(400).json({ message: "User not in project" });

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignedTo: assignedTo || [],
    });

    const io = req.app.get("io");
    io.to(projectId).emit("taskCreated", task);

    await logActivity(
      projectId,
      req.user._id,
      "TASK_CREATED",
      `${req.user.name} created task "${task.title}"`,
    );

    io.to(project._id.toString()).emit("newActivity");

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Tasks for Project
exports.getProjectTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      project: req.params.projectId,
    }).populate("assignedTo", "name email");

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Task Status
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const task = await Task.findById(req.params.taskId);

    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = status;
    await task.save();

    const io = req.app.get("io");

    // 🔥 Send updated task (Kanban real-time)
    const populatedTask = await Task.findById(task._id).populate(
      "assignedTo",
      "name email",
    );

    io.to(task.project.toString()).emit("taskUpdated", populatedTask);

    // 🔥 FIXED ACTIVITY LOG
    await logActivity(
      task.project,
      req.user._id,
      "TASK_STATUS_CHANGED",
      `${req.user.name} moved task "${task.title}" to ${status}`,
      io, // ✅ VERY IMPORTANT
    );

    // ❌ REMOVE THIS LINE (WRONG)
    // io.to(projectId).emit("newActivity");

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.assignTask = async (req, res) => {
  try {
    const { assignedTo } = req.body; // this will be array

    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const project = await Project.findById(task.project);

    // Ensure all users are project members
    for (let userId of assignedTo) {
      if (!project.members.includes(userId)) {
        return res.status(400).json({ message: "User not in project" });
      }
    }

    task.assignedTo = assignedTo;
    await task.save();

    // 🔥 Re-fetch populated version
    const populatedTask = await Task.findById(task._id).populate(
      "assignedTo",
      "name email",
    );

    const io = req.app.get("io");
    io.to(task.project.toString()).emit("taskUpdated", populatedTask);

    await logActivity(
      task.project,
      req.user._id,
      "TASK_ASSIGNED",
      `${req.user.name} updated assignment for task "${task.title}"`,
    );

    io.to(project._id.toString()).emit("newActivity");

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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
