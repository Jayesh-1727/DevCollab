const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const ChatMessage = require("./models/ChatMessage");
require("dotenv").config();

const app = express();

// ================= Middleware =================
app.use(cors());
app.use(express.json());

// ================= Routes =================
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const projectRoutes = require("./routes/projectRoutes");
app.use("/api/projects", projectRoutes);

const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.send("DevCollab API Running");
});

// ================= MongoDB =================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ================= Socket.io Setup =================

// Create HTTP server from express app
const server = http.createServer(app);

// Attach socket.io to server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Vite default frontend port
    methods: ["GET", "POST"],
  },
});

app.set("io", io);
const onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinProject", ({ projectId, user }) => {
    socket.join(projectId);

    // Initialize project room
    if (!onlineUsers[projectId]) {
      onlineUsers[projectId] = {};
    }

    // Store user in project
    onlineUsers[projectId][socket.id] = user;

    // Emit updated online list
    io.to(projectId).emit("onlineUsers", Object.values(onlineUsers[projectId]));
  });

  socket.on("sendMessage", async (data) => {
    try {
      const { projectId, message, userId } = data;

      // ✅ Save message
      const newMessage = await ChatMessage.create({
        project: projectId,
        user: userId,
        message,
      });

      // ✅ Populate user
      const populated = await newMessage.populate("user", "name");

      // ✅ Emit to all users in project
      io.to(projectId).emit("receiveMessage", {
        message: populated.message,
        user: populated.user.name,
        createdAt: populated.createdAt,
      });
    } catch (error) {
      console.error("Chat error:", error);
    }
  });

  socket.on("disconnecting", () => {
    for (const room of socket.rooms) {
      if (onlineUsers[room]) {
        delete onlineUsers[room][socket.id];

        io.to(room).emit("onlineUsers", Object.values(onlineUsers[room]));
      }
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// ================= Start Server =================
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
