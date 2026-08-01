import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  AlertTriangle,
  Settings,
  Zap,
  LogOut,
  ChevronRight,
  Search,
} from 'lucide-react';

const mainNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, enabled: true, shortcut: 'G D' },
  { label: 'Projects', path: '/projects', icon: FolderKanban, enabled: true, shortcut: 'G P' },
  { label: 'Issues', path: '/issues', icon: AlertTriangle, enabled: true, shortcut: 'G I' },
];

const secondaryNavItems = [
  { label: 'Settings', path: '/settings', icon: Settings, enabled: false, shortcut: '' },
];

const getBreadcrumb = (pathname) => {
  if (pathname.startsWith('/dashboard')) return 'Overview';
  if (pathname.startsWith('/projects/new')) return 'Create Application';
  if (pathname.startsWith('/projects/')) return 'Project Configuration';
  if (pathname.startsWith('/projects')) return 'Projects Directory';
  if (pathname.startsWith('/issues/')) return 'Issue Diagnostics';
  if (pathname.startsWith('/issues')) return 'Exception Feed';
  return 'App';
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const currentBreadcrumb = getBreadcrumb(location.pathname);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-icon">
            <Zap size={16} fill="currentColor" />
          </div>
          <span className="brand-name">BugPulse</span>
        </div>

        <div className="sidebar-workspace">
          <div className="workspace-info">
            <div className="workspace-avatar">B</div>
            <span className="workspace-title">BugPulse Workspace</span>
          </div>
          <div className="workspace-status-dot" title="All Services Operational"></div>
        </div>

        <div className="sidebar-section-title">OBSERVABILITY</div>

        <nav className="sidebar-nav">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">
                  <Icon size={17} />
                </span>
                {item.label}
                {item.shortcut && <span className="shortcut-kbd">{item.shortcut}</span>}
              </NavLink>
            );
          })}

          <div className="sidebar-section-title" style={{ marginTop: '12px' }}>SETTINGS</div>

          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.path}
                className="sidebar-link disabled"
                title="Coming in a future release"
              >
                <span className="nav-icon">
                  <Icon size={17} />
                </span>
                {item.label}
                <span className="coming-soon">Soon</span>
              </span>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
            <div className="user-details">
              <span className="user-name">{user?.name || 'User'}</span>
              <span className="user-email">{user?.email || 'user@example.com'}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-logout" onClick={logout} type="button">
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="top-nav-bar">
          <div className="breadcrumbs">
            <span className="breadcrumb-item">BugPulse</span>
            <ChevronRight size={13} className="breadcrumb-separator" />
            <span className="breadcrumb-active">{currentBreadcrumb}</span>
          </div>
          <button type="button" className="command-trigger-btn" onClick={() => {}}>
            <Search size={14} />
            <span>Search or jump to...</span>
            <span className="shortcut-kbd">⌘K</span>
          </button>
        </div>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;


