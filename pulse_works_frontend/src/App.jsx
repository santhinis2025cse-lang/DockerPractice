import React, { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  Link,
  useLocation,
} from "react-router-dom";
import {
  GlobalStyle,
  Shell,
  Topbar,
  Brand,
  Layout,
  Sidebar,
  Nav,
  NavItem,
  Main,
} from "./styles";
import {
  LayoutDashboard,
  ListTodo,
  Users as UsersIcon,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import api from "./services/api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import CreateTask from "./pages/CreateTask";
import Users from "./pages/Users";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/Settings";

function Protected({ children, role }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);
  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return <LayoutShell user={user}>{children}</LayoutShell>;
}
function LayoutShell({ user, children }) {
  const nav = useNavigate(),
    loc = useLocation();
  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/tasks", "Tasks", ListTodo],
    ...(user.role === "admin" ? [["/users", "Users", UsersIcon]] : []),
    ["/analytics", "Analytics", BarChart3],
    ["/settings", "Settings", Settings],
  ];
  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      // Header-token cleanup is disabled because this app uses cookie-only auth.
      // sessionStorage.removeItem("pulseworks_token");
      // delete api.defaults.headers.common.Authorization;
      nav("/login");
    }
  }
  return (
    <Shell>
      <Topbar>
        <Brand>
          Pulse<span>Works</span>
        </Brand>
        <div>
          {user.name} · {user.role === "admin" ? "Admin" : "User"}{" "}
          <button onClick={logout} style={{ marginLeft: 12 }}>
            Logout
          </button>
        </div>
      </Topbar>
      <Layout>
        <Sidebar>
          <Nav>
            {links.map(([path, label, Icon]) => (
              <NavItem
                key={path}
                className={loc.pathname === path ? "active" : ""}
                onClick={() => nav(path)}
              >
                <Icon size={18} />
                <span className="label">{label}</span>
              </NavItem>
            ))}
          </Nav>
        </Sidebar>
        <Main>{children}</Main>
      </Layout>
    </Shell>
  );
}
export default function App() {
  return (
    <>
      <GlobalStyle />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />
        <Route
          path="/tasks"
          element={
            <Protected>
              <Tasks />
            </Protected>
          }
        />
        <Route
          path="/tasks/create"
          element={
            <Protected role="admin">
              <CreateTask />
            </Protected>
          }
        />
        <Route
          path="/users"
          element={
            <Protected role="admin">
              <Users />
            </Protected>
          }
        />
        <Route
          path="/analytics"
          element={
            <Protected>
              <Analytics />
            </Protected>
          }
        />
        <Route
          path="/settings"
          element={
            <Protected>
              <SettingsPage />
            </Protected>
          }
        />
      </Routes>
    </>
  );
}
