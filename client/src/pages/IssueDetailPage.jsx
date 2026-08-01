import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getIssueById,
  patchIssueStatus,
  getIssueEvents,
  postIssueAIAnalysis,
} from '../api/issues';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Loader2,
  Globe,
  Monitor,
  Smartphone,
  Copy,
  Check,
  Cpu,
  Fingerprint,
} from 'lucide-react';

const AI_FIELDS = [
  { key: 'summary', label: 'Summary' },
  { key: 'probableRootCause', label: 'Probable Root Cause' },
  { key: 'explanation', label: 'Explanation' },
  { key: 'suggestedFix', label: 'Suggested Code Fix' },
  { key: 'debuggingSteps', label: 'Recommended Debugging Steps' },
  { key: 'preventionTips', label: 'Prevention & Safety Rules' },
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
  const [copiedTraceId, setCopiedTraceId] = useState(null);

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

  const handleCopyTrace = async (eventId, trace) => {
    try {
      await navigator.clipboard.writeText(trace);
      setCopiedTraceId(eventId);
      setTimeout(() => setCopiedTraceId(null), 2000);
    } catch (err) {
      console.error('Failed to copy stack trace:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Analyzing exception telemetry...</p>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="project-not-found">
        <h2>Exception Group Not Found</h2>
        <p>The requested issue fingerprint could not be located in your organization.</p>
        <Link to="/issues" className="btn btn-primary">
          Return to Feed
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
            <ArrowLeft size={14} /> Back to Exception Feed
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
            {issue.occurrenceCount === 1 ? '' : 's'} · last captured{' '}
            {new Date(issue.lastSeen).toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleToggleStatus}
          className={`btn ${issue.status === 'resolved' ? 'btn-ghost' : 'btn-primary'}`}
          disabled={updatingStatus}
        >
          {updatingStatus ? (
            <>
              <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Updating...
            </>
          ) : issue.status === 'resolved' ? (
            <>
              <RotateCcw size={15} /> Reopen Issue
            </>
          ) : (
            <>
              <CheckCircle2 size={15} /> Mark as Resolved
            </>
          )}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="project-detail-layout">
        <div className="details-main-section">
          {/* Sentry-Grade Glowing AI Assistant Card */}
          <div className="ai-assistant-frame">
            <div className="ai-assistant-card">
              <div className="ai-analysis-header">
                <h2>
                  <Sparkles size={18} style={{ color: 'var(--signal)', display: 'inline', marginRight: '6px' }} />
                  AI Root-Cause Assistant
                  <span className="coming-soon" style={{ color: 'var(--signal)', background: 'var(--signal-soft)', borderColor: 'var(--signal-glow)' }}>
                    <Cpu size={10} style={{ display: 'inline', marginRight: '3px' }} /> Groq Llama3 70B
                  </span>
                </h2>
                <button
                  onClick={handleAnalyze}
                  className="btn btn-primary"
                  disabled={analyzing}
                >
                  {analyzing ? (
                    <>
                      <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Diagnosing...
                    </>
                  ) : hasAnalysis ? (
                    <>
                      <Sparkles size={15} /> Re-analyze Trace
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} /> Analyze with AI
                    </>
                  )}
                </button>
              </div>

              {analysisError && <div className="alert alert-error">{analysisError}</div>}

              {analyzing && (
                <p className="section-desc" style={{ color: 'var(--signal)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Synthesizing stack frames and generating root-cause resolution with Groq LLM engine...
                </p>
              )}

              {!analyzing && !hasAnalysis && !analysisError && (
                <p className="section-desc">
                  No automated root-cause analysis generated for this fingerprint. Trigger AI analysis to generate diagnosis & code fix suggestions.
                </p>
              )}

              {!analyzing && hasAnalysis && (
                <div className="ai-analysis-body">
                  {issue.aiAnalysis.confidence != null && (
                    <div className="ai-confidence">
                      <Sparkles size={13} />
                      AI Diagnosis Confidence: {Math.round(issue.aiAnalysis.confidence * 100)}%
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
          </div>

          {/* Recent Error Captures List */}
          <div className="detail-card">
            <h2>Recent Event Captures ({events.length})</h2>
            {events.length === 0 ? (
              <p className="section-desc">No raw event payloads captured yet for this issue fingerprint.</p>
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
                      {event.url && (
                        <span>
                          <Globe size={11} style={{ display: 'inline', marginRight: '4px' }} />
                          {event.url}
                        </span>
                      )}
                      {event.browser && (
                        <span>
                          <Monitor size={11} style={{ display: 'inline', marginRight: '4px' }} />
                          {event.browser}
                        </span>
                      )}
                      {event.operatingSystem && (
                        <span>
                          <Smartphone size={11} style={{ display: 'inline', marginRight: '4px' }} />
                          {event.operatingSystem}
                        </span>
                      )}
                    </div>
                    {event.stackTrace && (
                      <div className="code-block-wrapper">
                        <button
                          onClick={() => handleCopyTrace(event._id, event.stackTrace)}
                          className="btn-copy-code"
                          type="button"
                        >
                          {copiedTraceId === event._id ? (
                            <>
                              <Check size={12} style={{ color: 'var(--success)', display: 'inline', marginRight: '3px' }} /> Copied
                            </>
                          ) : (
                            <>
                              <Copy size={12} style={{ display: 'inline', marginRight: '3px' }} /> Copy Stacktrace
                            </>
                          )}
                        </button>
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

        {/* Sidebar Metadata */}
        <div className="details-side-section">
          <div className="detail-card">
            <h3>Issue Fingerprint Info</h3>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Error Class</span>
                <span className="meta-val">{issue.errorType || '—'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">First Captured</span>
                <span className="meta-val">
                  {new Date(issue.firstSeen).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Captured</span>
                <span className="meta-val">
                  {new Date(issue.lastSeen).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">SHA Fingerprint</span>
                <span className="meta-val fingerprint" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Fingerprint size={12} />
                  {issue.fingerprint}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetailPage;


