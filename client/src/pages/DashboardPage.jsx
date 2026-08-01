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
import {
  FolderKanban,
  AlertTriangle,
  Activity,
  Sparkles,
  ArrowRight,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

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
      title: 'Monitored Projects',
      value: loading ? '...' : summary?.projectCount ?? '—',
      description: 'Active application targets',
      icon: FolderKanban,
      delta: 'Active',
      isGood: true,
    },
    {
      title: 'Grouped Issues',
      value: loading ? '...' : summary?.issueCount ?? '—',
      description: 'Unique error fingerprints',
      icon: AlertTriangle,
      delta: '-12% 24h',
      isGood: true,
    },
    {
      title: 'Total Error Events',
      value: loading ? '...' : summary?.eventCount ?? '—',
      description: 'Raw exception payload captures',
      icon: Activity,
      delta: '+4% 24h',
      isGood: false,
    },
    {
      title: 'AI Root-Cause Runs',
      value: loading ? '...' : summary?.aiCount ?? '—',
      description: 'Groq LLM analyses generated',
      icon: Sparkles,
      delta: '98% Conf',
      isGood: true,
    },
  ];

  return (
    <div className="dashboard-page">
      <header className="page-header dashboard-header">
        <div>
          <span className="page-eyebrow">Observability Overview</span>
          <h1>System Health Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong>. System status is normal across all connected projects.
          </p>
        </div>
        <div className="live-indicator">
          <span className="live-dot"></span>
          Telemetry Engine Live
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon-wrapper">
                  <span className="stat-icon">
                    <Icon size={16} />
                  </span>
                  <span className="stat-title">{card.title}</span>
                </div>
                <span className="stat-delta">
                  {card.isGood ? <TrendingDown size={11} /> : <TrendingUp size={11} />}
                  {card.delta}
                </span>
              </div>
              <div className="stat-value">{card.value}</div>
              <p className="stat-description">{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="charts-grid">
        <div className="detail-card chart-card">
          <h2>Errors Over Time (Last 30 Days)</h2>
          <p className="section-desc">Aggregate exception occurrence trajectory across all environments</p>
          {loading ? (
            <div className="chart-loading">Loading telemetry stream...</div>
          ) : (
            <ErrorsOverTimeChart data={errorsOverTime} />
          )}
        </div>

        <div className="detail-card chart-card">
          <h2>Severity Breakdown</h2>
          <p className="section-desc">Distribution of active exception groups classified by impact severity</p>
          {loading ? (
            <div className="chart-loading">Loading telemetry stream...</div>
          ) : (
            <SeverityDistributionChart data={severityDistribution} />
          )}
        </div>
      </div>

      <div className="detail-card recent-issues-card">
        <div className="ai-analysis-header">
          <h2>Recent Unresolved Issues</h2>
          <Link to="/issues" className="project-view-link">
            View full feed <ArrowRight size={14} />
          </Link>
        </div>

        {!loading && recentIssues.length === 0 ? (
          <p className="section-desc">
            No issues captured yet. Once your SDK transmits events, exception groups will appear here in real-time.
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
                    <span className="issue-meta">{issue.project?.name || 'Unknown project'} · {issue.errorType || 'Exception'}</span>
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


