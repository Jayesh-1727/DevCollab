import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";

const Sidebar = ({ collapsed }) => {
  const location = useLocation();

  return (
    <aside
      style={{
        width: collapsed ? "80px" : "240px",
        background: "var(--sidebar-bg)",
        color: "var(--sidebar-text)",
        borderRight: "1px solid var(--border-color)",
        transition: "width 0.25s ease",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Logo */}
      <div
        style={{
          height: "70px",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start",
          paddingLeft: collapsed ? 0 : "20px",
          fontWeight: 700,
          fontSize: "18px",
        }}
      >
        {collapsed ? "DC" : "DevCollab"}
      </div>

      {/* Navigation */}
      <div style={{ padding: "10px" }}>
        <Link
          to="/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            padding: "12px",
            borderRadius: "10px",
            textDecoration: "none",
            color: "inherit",
            background:
              location.pathname === "/dashboard"
                ? "var(--accent)"
                : "transparent",
            //color: location.pathname === "/dashboard" ? "#fff" : "inherit",
            transition: "all 0.2s ease",
          }}
        >
          <LayoutDashboard size={18} />
          {!collapsed && <span style={{ marginLeft: "10px" }}>Dashboard</span>}
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
