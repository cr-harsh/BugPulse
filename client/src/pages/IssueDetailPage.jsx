import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getIssueById,
  patchIssueStatus,
  getIssueEvents,
  postIssueAIAnalysis,
} from '../api/issues';

const AI_FIELDS = [
  { key: 'summary', label: 'Summary' },
  { key: 'probableRootCause', label: 'Probable Root Cause' },
  { key: 'explanation', label: 'Explanation' },
  { key: 'suggestedFix', label: 'Suggested Fix' },
  { key: 'debuggingSteps', label: 'Debugging Steps' },
  { key: 'preventionTips', label: 'Prevention Tips' },
];

const IssueDetailPage = () => {
  const { id } = useParams();

  const [issue, setIssue] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const fetchAll = async () => {
    try {
      const [issueData, eventsData] = await Promise.all([
        getIssueById(id),
        getIssueEvents(id, 10),
      ]);
      setIssue(issueData);
      setEvents(eventsData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load issue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleToggleStatus = async () => {
    if (!issue) return;
    const nextStatus = issue.status === 'resolved' ? 'unresolved' : 'resolved';
    setUpdatingStatus(true);
    try {
      const updated = await patchIssueStatus(id, nextStatus);
      setIssue((prev) => ({ ...prev, status: updated.status }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setAnalysisError('');
    try {
      const analysis = await postIssueAIAnalysis(id);
      setIssue((prev) => ({ ...prev, aiAnalysis: analysis }));
    } catch (err) {
      setAnalysisError(
        err.response?.data?.message || 'AI analysis failed. Please try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading issue...</p>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="project-not-found">
        <h2>Issue Not Found</h2>
        <p>The requested issue could not be found or you do not have permission to view it.</p>
        <Link to="/issues" className="btn btn-primary">
          Back to Issues
        </Link>
      </div>
    );
  }

  const hasAnalysis = issue.aiAnalysis && issue.aiAnalysis.summary;

  return (
    <div className="issue-detail-page">
      <header className="page-header project-detail-header">
        <div>
          <Link to="/issues" className="back-link">
            ← Back to Issues
          </Link>
          <div className="title-row">
            <h1>{issue.title}</h1>
            <span className={`severity-badge severity-${issue.severity}`}>
              {issue.severity}
            </span>
            <span className={`status-badge status-${issue.status}`}>{issue.status}</span>
          </div>
          <p className="page-subtitle">
            {issue.project?.name || 'Unknown project'} · {issue.occurrenceCount} occurrence
            {issue.occurrenceCount === 1 ? '' : 's'} · last seen{' '}
            {new Date(issue.lastSeen).toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleToggleStatus}
          className={`btn ${issue.status === 'resolved' ? 'btn-ghost' : 'btn-primary'}`}
          disabled={updatingStatus}
        >
          {updatingStatus
            ? 'Updating...'
            : issue.status === 'resolved'
            ? 'Reopen Issue'
            : 'Mark as Resolved'}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="project-detail-layout">
        <div className="details-main-section">
          {/* AI Analysis */}
          <div className="detail-card ai-analysis-card">
            <div className="ai-analysis-header">
              <h2>AI Root-Cause Analysis</h2>
              <button
                onClick={handleAnalyze}
                className="btn btn-primary"
                disabled={analyzing}
              >
                {analyzing ? 'Analyzing...' : hasAnalysis ? 'Re-analyze' : 'Analyze with AI'}
              </button>
            </div>

            {analysisError && <div className="alert alert-error">{analysisError}</div>}

            {analyzing && (
              <p className="section-desc">
                Sending this issue's latest event to the AI service — this can take a few
                seconds...
              </p>
            )}

            {!analyzing && !hasAnalysis && !analysisError && (
              <p className="section-desc">
                No AI analysis yet for this issue. Click "Analyze with AI" to get a root-cause
                suggestion from Groq.
              </p>
            )}

            {!analyzing && hasAnalysis && (
              <div className="ai-analysis-body">
                {issue.aiAnalysis.confidence != null && (
                  <div className="ai-confidence">
                    Confidence: {Math.round(issue.aiAnalysis.confidence * 100)}%
                  </div>
                )}
                {AI_FIELDS.map(
                  ({ key, label }) =>
                    issue.aiAnalysis[key] && (
                      <div className="ai-field" key={key}>
                        <span className="meta-label">{label}</span>
                        <p>{issue.aiAnalysis[key]}</p>
                      </div>
                    )
                )}
                {issue.aiAnalysis.generatedAt && (
                  <p className="issue-date">
                    Generated {new Date(issue.aiAnalysis.generatedAt).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Recent Events */}
          <div className="detail-card">
            <h2>Recent Events</h2>
            {events.length === 0 ? (
              <p className="section-desc">No events recorded yet.</p>
            ) : (
              <div className="event-list">
                {events.map((event) => (
                  <div key={event._id} className="event-item">
                    <div className="event-item-header">
                      <span className="event-message">{event.message}</span>
                      <span className="issue-date">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="event-item-meta">
                      {event.url && <span>{event.url}</span>}
                      {event.browser && <span>{event.browser}</span>}
                      {event.operatingSystem && <span>{event.operatingSystem}</span>}
                    </div>
                    {event.stackTrace && (
                      <div className="code-block-wrapper">
                        <pre>
                          <code>{event.stackTrace}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="details-side-section">
          <div className="detail-card">
            <h3>Issue Metadata</h3>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Error Type</span>
                <span className="meta-val">{issue.errorType || '—'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">First Seen</span>
                <span className="meta-val">
                  {new Date(issue.firstSeen).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Seen</span>
                <span className="meta-val">
                  {new Date(issue.lastSeen).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Fingerprint</span>
                <span className="meta-val fingerprint">{issue.fingerprint}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetailPage;
