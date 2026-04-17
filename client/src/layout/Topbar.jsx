import { Menu, Sun, Moon, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

const Topbar = ({ toggleSidebar }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <header
      style={{
        height: "70px",
        background: "var(--bg-card)",
        borderBottom: "1px solid var(--border-color)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <Menu size={20} style={{ cursor: "pointer" }} onClick={toggleSidebar} />
        <span>Welcome, {user?.user?.name}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <button
          className="btn btn-sm btn-accent"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <LogOut
          size={18}
          style={{ cursor: "pointer" }}
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        />
      </div>
    </header>
  );
};

export default Topbar;
