const express = require("express");
const router = express.Router();
const {
  createTask,
  getProjectTasks,
  updateTaskStatus,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const { assignTask } = require("../controllers/taskController");

router.post("/:projectId", protect, createTask);
router.get("/:projectId", protect, getProjectTasks);
router.put("/:taskId", protect, updateTaskStatus);
router.put("/assign/:taskId", protect, assignTask);

module.exports = router;
