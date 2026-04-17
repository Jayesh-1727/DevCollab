const ActivityLog = require("../models/ActivityLog");

const logActivity = async (projectId, userId, action, message, io) => {
  try {
    await ActivityLog.create({
      project: projectId,
      user: userId,
      action,
      message,
      readBy: [userId],
    });

    // 🔥 EMIT REAL-TIME UPDATE
    if (io) {
      io.to(projectId.toString()).emit("newActivity");
    }
  } catch (error) {
    console.error("Activity log error:", error.message);
  }
};

module.exports = logActivity;
