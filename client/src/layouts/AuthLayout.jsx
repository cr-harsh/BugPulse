import { Outlet } from 'react-router-dom';
import { Zap } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="auth-layout">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-logo">
            <div className="logo-icon">
              <Zap size={18} fill="currentColor" />
            </div>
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

