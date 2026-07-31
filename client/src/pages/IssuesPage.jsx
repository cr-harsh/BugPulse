import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getIssues } from '../api/issues';

const IssuesPage = () => {
  const [issues, setIssues] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      try {
        const params = {};
        if (status) params.status = status;
        if (severity) params.severity = severity;
        const data = await getIssues(params);
        setIssues(data.issues);
        setTotal(data.total);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load issues.');
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [status, severity]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading issues...</p>
      </div>
    );
  }

  return (
    <div className="issues-page">
      <header className="page-header project-header">
        <div>
          <h1>Issues</h1>
          <p className="page-subtitle">
            {total} grouped error{total === 1 ? '' : 's'} across your projects
          </p>
        </div>
        <div className="issue-filters">
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="unresolved">Unresolved</option>
            <option value="resolved">Resolved</option>
          </select>
          <select
            className="form-select"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="">All severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {issues.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">⚠</span>
          <h2>No issues found</h2>
          <p>
            {status || severity
              ? 'No issues match the selected filters.'
              : "Once your SDK reports errors, they'll show up here grouped by fingerprint."}
          </p>
        </div>
      ) : (
        <div className="issue-list">
          {issues.map((issue) => (
            <Link key={issue._id} to={`/issues/${issue._id}`} className="issue-row">
              <div className="issue-row-main">
                <span className={`severity-badge severity-${issue.severity}`}>
                  {issue.severity}
                </span>
                <div className="issue-row-text">
                  <span className="issue-title">{issue.title}</span>
                  <span className="issue-meta">
                    {issue.project?.name || 'Unknown project'} · {issue.errorType || 'Error'}
                  </span>
                </div>
              </div>
              <div className="issue-row-side">
                <span className={`status-badge status-${issue.status}`}>{issue.status}</span>
                <span className="issue-count">{issue.occurrenceCount}×</span>
                <span className="issue-date">
                  {new Date(issue.lastSeen).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default IssuesPage;
