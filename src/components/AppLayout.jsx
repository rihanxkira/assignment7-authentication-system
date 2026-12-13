import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  ChevronRight,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

function buildBreadcrumbs(pathname) {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0 || segments[0] === 'dashboard') {
    return [{ label: 'Dashboard', to: '/dashboard' }];
  }

  const crumbs = [{ label: 'Dashboard', to: '/dashboard' }];
  if (segments[0] === 'tasks') {
    crumbs.push({ label: 'Tasks', to: '/tasks' });
    if (segments[1] === 'new') {
      crumbs.push({ label: 'Add Task', to: '/tasks/new' });
    } else if (segments[1]) {
      crumbs.push({ label: decodeURIComponent(segments[1]), to: pathname });
    }
  } else if (segments[0] === 'completed') {
    crumbs.push({ label: 'Completed Tasks', to: '/completed' });
  } else {
    crumbs.push({ label: segments.join(' / '), to: pathname });
  }
  return crumbs;
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { tasks } = useTasks();
  const location = useLocation();
  const navigate = useNavigate();

  const activeCount = tasks.filter((t) => t.status !== 'Closed').length;
  const closedCount = tasks.filter((t) => t.status === 'Closed').length;
  const breadcrumbs = buildBreadcrumbs(location.pathname);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const closeSidebar = () => setMobileOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div>
          <div className="brand">
            <div className="brand-mark">
              <CheckSquare size={18} />
            </div>
            <div>
              <div className="brand-title">TaskFlow</div>
              <div className="brand-subtitle">Routed Task Manager</div>
            </div>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ marginLeft: 'auto' }}
              onClick={closeSidebar}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>

          <div className="nav-section-label">Workspace</div>
          <nav className="nav-list" aria-label="Primary navigation">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-item-left">
                <LayoutDashboard size={17} />
                Dashboard
              </span>
            </NavLink>

            <NavLink
              to="/tasks"
              end
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-item-left">
                <ListTodo size={17} />
                Tasks
              </span>
              <span className="nav-count">{activeCount}</span>
            </NavLink>

            <NavLink
              to="/tasks/new"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-item-left">
                <PlusCircle size={17} />
                Add Task
              </span>
            </NavLink>

            <NavLink
              to="/completed"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-item-left">
                <CheckSquare size={17} />
                Completed Tasks
              </span>
              <span className="nav-count">{closedCount}</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{user?.username || 'Student User'}</div>
              <div className="user-email">
                {user?.remember ? 'Remembered session' : 'Session only'}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <nav className="breadcrumb" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <span
                    key={crumb.to + idx}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    {idx > 0 && <ChevronRight size={14} />}
                    {isLast ? (
                      <span className="breadcrumb-current">{crumb.label}</span>
                    ) : (
                      <Link to={crumb.to}>{crumb.label}</Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="route-pill" title="Current Route & Protected Session">
            <ShieldCheck size={14} color="#059669" />
            <span>
              {location.pathname}
              {location.search}
            </span>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
