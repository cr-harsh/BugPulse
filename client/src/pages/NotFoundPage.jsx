import { Link } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="empty-state" style={{ minHeight: '60vh', justifyContent: 'center' }}>
      <div className="empty-icon" style={{ width: '56px', height: '56px' }}>
        <FileQuestion size={28} />
      </div>
      <h1 style={{ fontSize: '2.5rem', margin: '0' }}>404</h1>
      <p style={{ color: 'var(--text-muted)' }}>The page you are looking for does not exist or has been moved.</p>
      <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: '12px' }}>
        <Home size={16} /> Return to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;

