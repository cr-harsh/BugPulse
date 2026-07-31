import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getDashboardSummary,
  getRecentIssues,
  getErrorsOverTime,
  getSeverityDistribution,
} from '../api/dashboard';
import ErrorsOverTimeChart from '../components/ErrorsOverTimeChart';
import SeverityDistributionChart from '../components/SeverityDistributionChart';

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);
  const [errorsOverTime, setErrorsOverTime] = useState([]);
  const [severityDistribution, setSeverityDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [summaryData, recentIssuesData, errorsOverTimeData, severityData] =
          await Promise.all([
            getDashboardSummary(),
            getRecentIssues(),
            getErrorsOverTime(),
            getSeverityDistribution(),
          ]);
        setSummary(summaryData);
        setRecentIssues(recentIssuesData);
        setErrorsOverTime(errorsOverTimeData);
        setSeverityDistribution(severityData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const cards = [
    {
      title: 'Projects',
      value: loading ? '...' : summary?.projectCount ?? '—',
      description: 'Monitor multiple applications',
      icon: '▣',
    },
    {
      title: 'Issues',
      value: loading ? '...' : summary?.issueCount ?? '—',
      description: 'Grouped error occurrences',
      icon: '⚠',
    },
    {
      title: 'Error Events',
      value: loading ? '...' : summary?.eventCount ?? '—',
      description: 'Individual error captures',
      icon: '✕',
    },
    {
      title: 'AI Analyses',
      value: loading ? '...' : summary?.aiCount ?? '—',
      description: 'Root-cause insights',
      icon: '⚡',
    },
  ];

  return (
    <div className="dashboard-page">
      <header className="page-header dashboard-header">
        <div>
          <span className="page-eyebrow">Overview</span>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong>
          </p>
        </div>
        <div className="live-indicator">
          <span className="live-dot"></span>
          Monitoring live
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.title} className="stat-card">
            <div className="stat-card-header">
              <span className="stat-icon">{card.icon}</span>
              <span className="stat-title">{card.title}</span>
            </div>
            <div className="stat-value">{card.value}</div>
            <p className="stat-description">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="detail-card chart-card">
          <h2>Errors Over Time</h2>
          <p className="section-desc">Daily error event count, last 30 days</p>
          {loading ? (
            <div className="chart-loading">Loading chart...</div>
          ) : (
            <ErrorsOverTimeChart data={errorsOverTime} />
          )}
        </div>

        <div className="detail-card chart-card">
          <h2>Severity Distribution</h2>
          <p className="section-desc">Issues grouped by severity level</p>
          {loading ? (
            <div className="chart-loading">Loading chart...</div>
          ) : (
            <SeverityDistributionChart data={severityDistribution} />
          )}
        </div>
      </div>

      <div className="detail-card recent-issues-card">
        <div className="ai-analysis-header">
          <h2>Recent Issues</h2>
          <Link to="/issues" className="project-view-link">
            View all →
          </Link>
        </div>

        {!loading && recentIssues.length === 0 ? (
          <p className="section-desc">
            No issues yet. Once your SDK reports errors, they'll show up here.
          </p>
        ) : (
          <div className="issue-list">
            {recentIssues.map((issue) => (
              <Link key={issue._id} to={`/issues/${issue._id}`} className="issue-row">
                <div className="issue-row-main">
                  <span className={`severity-badge severity-${issue.severity}`}>
                    {issue.severity}
                  </span>
                  <div className="issue-row-text">
                    <span className="issue-title">{issue.title}</span>
                    <span className="issue-meta">{issue.project?.name || 'Unknown project'}</span>
                  </div>
                </div>
                <div className="issue-row-side">
                  <span className={`status-badge status-${issue.status}`}>{issue.status}</span>
                  <span className="issue-date">
                    {new Date(issue.lastSeen).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
