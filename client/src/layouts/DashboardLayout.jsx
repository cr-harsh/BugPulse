import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '◉', enabled: true },
  { label: 'Projects', path: '/projects', icon: '▣', enabled: true },
  { label: 'Issues', path: '/issues', icon: '⚠', enabled: false },
  { label: 'Settings', path: '/settings', icon: '⚙', enabled: false },
];

const DashboardLayout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="logo-icon">⚡</span>
          <span className="brand-name">BugPulse</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) =>
            item.enabled ? (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ) : (
              <span key={item.path} className="sidebar-link disabled" title="Coming in a future stage">
                <span className="nav-icon">{item.icon}</span>
                {item.label}
                <span className="coming-soon">Soon</span>
              </span>
            )
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
