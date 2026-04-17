import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const fetchProjects = async () => {
    const { data } = await API.get("/projects");
    setProjects(data);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const { data } = await API.post("/projects", { name, description });

      // ✅ Instant UI update (no reload feeling)
      setProjects((prev) => [data, ...prev]);

      // ✅ Reset form
      setName("");
      setDescription("");

      // ✅ Close modal
      setShowModal(false);

      // ✅ Success feedback
      alert("Project created successfully"); // next step → toast
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create project");
    }
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <div>
          <h2 style={{ fontWeight: 700 }}>Your Projects</h2>
          <p style={{ color: "var(--text-muted)" }}>
            Manage and collaborate on your workspaces
          </p>
        </div>

        <button className="btn btn-accent" onClick={() => setShowModal(true)}>
          <Plus size={16} style={{ marginRight: 6 }} />
          New Project
        </button>
      </div>

      {/* Projects Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {projects.map((project) => (
          <Link
            key={project._id}
            to={`/project/${project._id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="card-soft">
              <h5 style={{ fontWeight: 600 }}>{project.name}</h5>
              <p style={{ color: "var(--text-muted)", marginTop: 8 }}>
                {project.description || "No description provided."}
              </p>
            </div>
          </Link>
        ))}

        {projects.length === 0 && (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "60px",
              color: "var(--text-muted)",
            }}
          >
            No projects yet. Create your first workspace.
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            className="card-soft"
            style={{
              width: "400px",
              animation: "fadeIn 0.2s ease",
            }}
          >
            <h5 style={{ marginBottom: "15px" }}>Create New Project</h5>

            <form onSubmit={handleCreate}>
              <input
                className="form-control mb-3"
                placeholder="Project Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <textarea
                className="form-control mb-3"
                placeholder="Description (optional)"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div
                style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
              >
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
