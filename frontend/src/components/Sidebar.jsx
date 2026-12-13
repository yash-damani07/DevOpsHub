
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  ShieldAlert,
  LogOut,
  Server,
  Code2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="devops-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Server size={24} />
        </div>

        <div>
          <h2>DevOpsHub</h2>
          <span>Monitoring Platform</span>
        </div>
      </div>

      <div className="sidebar-section-label">
        MAIN MENU
      </div>

      <nav className="sidebar-navigation">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/monitoring-history"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Activity size={19} />
          <span>Monitoring History</span>
        </NavLink>

        <NavLink
          to="/incidents"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <ShieldAlert size={19} />
          <span>Incidents</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-platform-info">
          <Code2 size={16} />
          <span>DevOps Monitoring</span>
        </div>

        <button
          className="sidebar-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
