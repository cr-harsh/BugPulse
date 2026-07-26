import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="auth-layout">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-logo">
            <span className="logo-icon">⚡</span>
            <h1>BugPulse</h1>
          </div>
          <p className="auth-tagline">AI-powered error monitoring for JavaScript apps</p>
        </div>
        <div className="auth-card">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
