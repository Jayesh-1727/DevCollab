import { useParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import API from "../services/api";
import { io } from "socket.io-client";

const ProjectPage = () => {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [title, setTitle] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const user = JSON.parse(localStorage.getItem("user"));

  // ================= SOCKET STATES =================
  const socketRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);

  // ================= FETCH FUNCTIONS =================

  const fetchProject = async () => {
    const { data } = await API.get(`/projects/${id}`);
    setProject(data);
  };

  const fetchTasks = async () => {
    const { data } = await API.get(`/tasks/${id}`);
    setTasks(data);
  };

  const fetchLogs = async () => {
    const { data } = await API.get(`/projects/${id}/logs`);
    setLogs(data);
  };

  const markAsRead = async () => {
    await API.put(`/projects/${id}/mark-read`);
    fetchUnreadCount();
  };

  const fetchMessages = async () => {
    const { data } = await API.get(`/projects/${id}/messages`);

    const formatted = data.map((msg) => ({
      message: msg.message,
      user: msg.user.name,
      createdAt: msg.createdAt,
    }));

    setMessages(formatted);
  };

  const fetchUnreadCount = async () => {
    const { data } = await API.get(`/projects/${id}/unread-count`);
    setUnreadCount(data.unread);
  };

  // ================= INITIAL LOAD =================

  useEffect(() => {
    fetchProject();
    fetchTasks();
    fetchLogs();
    fetchMessages();
    fetchUnreadCount();
  }, [id]);

  // ================= SOCKET SETUP =================

  useEffect(() => {
    socketRef.current = io("http://localhost:5000");

    socketRef.current.emit("joinProject", {
      projectId: id,
      user: {
        id: user.user.id,
        name: user.user.name,
      },
    });

    socketRef.current.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socketRef.current.on("taskCreated", (newTask) => {
      setTasks((prev) => [...prev, newTask]);
    });

    socketRef.current.on("taskUpdated", (updatedTask) => {
      setTasks((prev) =>
        prev.map((task) => (task._id === updatedTask._id ? updatedTask : task)),
      );
    });

    socketRef.current.on("newActivity", () => {
      fetchUnreadCount();
      fetchLogs();
    });

    socketRef.current.on("projectDeleted", () => {
      alert("This project was deleted by the owner.");
      window.location.href = "/dashboard";
    });

    socketRef.current.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [id]);
  // ================= HANDLERS =================

  const handleCreate = async (e) => {
    e.preventDefault();
    await API.post(`/tasks/${id}`, { title });
    setTitle("");
    fetchTasks();
    fetchLogs();
  };

  const handleInvite = async (e) => {
    e.preventDefault();

    await API.post(`/projects/${id}/invite`, {
      email: inviteEmail,
    });

    setInviteEmail("");
    fetchProject();
    fetchLogs();

    alert("User invited successfully"); // later replace with toast
  };

  const updateStatus = async (taskId, status) => {
    await API.put(`/tasks/${taskId}`, { status });
    fetchTasks();
    fetchLogs();
  };

  const assignUser = async (taskId, userIds) => {
    await API.put(`/tasks/assign/${taskId}`, {
      assignedTo: userIds,
    });
    fetchTasks();
    fetchLogs();
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (!confirmDelete) return;

    await API.delete(`/projects/${id}`);

    window.location.href = "/dashboard";
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;

    const user = JSON.parse(localStorage.getItem("user"));

    socketRef.current.emit("sendMessage", {
      projectId: id,
      message: chatInput,
      userId: user.user.id,
      userName: user.user.name,
    });

    setChatInput("");
  };

  if (!project) return <h2>Loading...</h2>;

  const todo = tasks.filter((t) => t.status === "todo");
  const inprogress = tasks.filter((t) => t.status === "inprogress");
  const done = tasks.filter((t) => t.status === "done");

  const loggedInUser = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="container-fluid px-4 py-3">
      {/* ===== HEADER ===== */}
      <div className="card-theme p-4 mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h4 className="fw-bold mb-1">{project.name}</h4>
          <p className="text-main mb-2">{project.description}</p>

          <div className="d-flex flex-wrap gap-2">
            {onlineUsers.map((u) => (
              <span key={u.id} className="badge bg-success">
                {u.name}
              </span>
            ))}
          </div>
        </div>

        {project.owner._id === loggedInUser.user.id && (
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            Delete
          </button>
        )}
      </div>

      {/* ===== CREATE TASK ===== */}
      <div className="card-theme p-3 mb-4">
        <form onSubmit={handleCreate} className="d-flex gap-2">
          <input
            className="form-control"
            placeholder="Create new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="btn btn-primary">Add</button>
        </form>
      </div>

      {/* ===== MAIN GRID ===== */}
      <div className="row g-4">
        {/* ===== LEFT SIDE ===== */}
        <div className="col-xl-9 col-lg-8">
          <div className="row g-4">
            <KanbanColumn
              title="Todo"
              tasks={todo}
              members={project.members}
              updateStatus={updateStatus}
              assignUser={assignUser}
              color="#3b82f6"
            />

            <KanbanColumn
              title="In Progress"
              tasks={inprogress}
              members={project.members}
              updateStatus={updateStatus}
              assignUser={assignUser}
              color="#f59e0b"
            />

            <KanbanColumn
              title="Done"
              tasks={done}
              members={project.members}
              updateStatus={updateStatus}
              assignUser={assignUser}
              color="#10b981"
            />
          </div>
        </div>

        {/* ===== RIGHT SIDE ===== */}

        <div className="col-xl-3 col-lg-4">
          {/* ===== Invite Members ===== */}
          {project.owner._id === loggedInUser.user.id && (
            <div className="card-theme p-3 mb-4">
              <h6 className="fw-semibold mb-3">Invite Member</h6>

              <form onSubmit={handleInvite} className="d-flex gap-2">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />

                <button className="btn btn-primary">Invite</button>
              </form>
            </div>
          )}

          {/* Activity */}
          <div className="card-theme p-3 mb-4">
            <h6 className="fw-semibold mb-3">
              Activity{" "}
              {unreadCount > 0 && (
                <span className="badge bg-danger">{unreadCount}</span>
              )}
            </h6>

            <div style={{ maxHeight: "250px", overflowY: "auto" }}>
              {logs.map((log) => (
                <div key={log._id} className="mb-3 border-bottom pb-2">
                  <strong>{log.user.name}</strong>
                  <p className="mb-1 small">{log.message}</p>
                  <small className="text-muted">
                    {new Date(log.createdAt).toLocaleString()}
                  </small>
                </div>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className="card-theme p-3">
            <h6 className="fw-semibold mb-3">Project Chat</h6>

            <div
              style={{
                height: "220px",
                overflowY: "auto",
                marginBottom: "10px",
              }}
            >
              {messages.map((msg, index) => (
                <div key={index} className="mb-2">
                  <strong>{msg.user}</strong>
                  <p className="mb-1">{msg.message}</p>
                  <small className="text-muted">
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </small>
                </div>
              ))}
            </div>

            <div className="d-flex gap-2">
              <input
                className="form-control"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type message..."
              />
              <button className="btn btn-primary" onClick={sendMessage}>
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= Column Component =================

const KanbanColumn = ({
  title,
  tasks,
  members,
  updateStatus,
  assignUser,
  color,
}) => (
  <div className="col-xl-4 col-md-6">
    <div className="card-theme p-3 h-100">
      <h6 className="fw-bold mb-3" style={{ color }}>
        {title}
      </h6>

      {tasks.map((task) => (
        <div key={task._id} className="p-3 mb-3 border rounded bg-light">
          <h6 className="mb-1 text-dark">{task.title}</h6>

          <div className="mb-2">
            <small className="text-muted">
              {task.assignedTo?.length > 0
                ? task.assignedTo.map((u) => u.name).join(", ")
                : "Unassigned"}
            </small>
          </div>

          <select
            multiple
            className="form-select form-select-sm mb-2"
            onChange={(e) => {
              const selected = Array.from(
                e.target.selectedOptions,
                (option) => option.value,
              );
              assignUser(task._id, selected);
            }}
          >
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => updateStatus(task._id, "todo")}
            >
              Todo
            </button>
            <button
              className="btn btn-sm btn-outline-warning"
              onClick={() => updateStatus(task._id, "inprogress")}
            >
              Progress
            </button>
            <button
              className="btn btn-sm btn-outline-success"
              onClick={() => updateStatus(task._id, "done")}
            >
              Done
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ProjectPage;
