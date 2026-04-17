import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar collapsed={collapsed} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Topbar toggleSidebar={() => setCollapsed(!collapsed)} />

        <main
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "30px",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
