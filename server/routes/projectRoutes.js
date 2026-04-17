const express = require("express");
const router = express.Router();

const {
  createProject,
  getUserProjects,
  inviteMember,
  getSingleProject,
  getProjectLogs,
  getProjectMessages,
  getUnreadCount,
  markLogsAsRead,
  deleteProject,
} = require("../controllers/projectController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createProject);
router.get("/", protect, getUserProjects);
router.post("/:id/invite", protect, inviteMember);
router.get("/:id", protect, getSingleProject);
router.get("/:id/logs", protect, getProjectLogs);
router.get("/:id/messages", protect, getProjectMessages);
router.get("/:id/unread-count", protect, getUnreadCount);
router.put("/:id/mark-read", protect, markLogsAsRead);
router.delete("/:id", protect, deleteProject);

module.exports = router;
