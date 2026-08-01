import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProjectById, regenerateApiKey, deleteProject } from '../api/projects';
import {
  ArrowLeft,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  Key,
  Terminal,
  Loader2,
  Eye,
  EyeOff,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

const packageManagers = [
  { id: 'npm', cmd: 'npm install @bugpulse/sdk' },
  { id: 'yarn', cmd: 'yarn add @bugpulse/sdk' },
  { id: 'pnpm', cmd: 'pnpm add @bugpulse/sdk' },
  { id: 'bun', cmd: 'bun add @bugpulse/sdk' },
];

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyCopied, setKeyCopied] = useState(false);
  const [snippetCopied, setSnippetCopied] = useState(false);
  const [pkgCmdCopied, setPkgCmdCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [activePkgManager, setActivePkgManager] = useState('npm');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await getProjectById(id);
        setProject(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load project details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleCopyKey = async () => {
    if (!project?.apiKey) return;
    try {
      await navigator.clipboard.writeText(project.apiKey);
      setKeyCopied(true);
      setTimeout(() => setKeyCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy API key:', err);
    }
  };

  const handleRegenerateKey = async () => {
    if (!window.confirm('Are you sure you want to regenerate the API key? The current key will be deactivated immediately.')) {
      return;
    }

    setRegenerating(true);
    setError('');

    try {
      const updatedProject = await regenerateApiKey(id);
      setProject(updatedProject);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to regenerate API key.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project? This will permanently delete the project and all related issues and error logs. This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    setError('');

    try {
      await deleteProject(id);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading application configuration...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-not-found">
        <h2>Application Not Found</h2>
        <p>The requested application project could not be found or you do not have access privileges.</p>
        <Link to="/projects" className="btn btn-primary">
          Return to Projects
        </Link>
      </div>
    );
  }

  const serverEndpoint = `${window.location.protocol}//${window.location.hostname}:5000/api/events`;
  const sdkSnippet = `import BugPulse from '@bugpulse/sdk';

BugPulse.init({
  apiKey: '${project.apiKey}',
  environment: '${project.environment}',
  endpoint: '${serverEndpoint}'
});`;

  const currentPkgObj = packageManagers.find((p) => p.id === activePkgManager) || packageManagers[0];

  const handleCopyPkgCmd = async () => {
    try {
      await navigator.clipboard.writeText(currentPkgObj.cmd);
      setPkgCmdCopied(true);
      setTimeout(() => setPkgCmdCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy package command:', err);
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(sdkSnippet);
      setSnippetCopied(true);
      setTimeout(() => setSnippetCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy SDK snippet:', err);
    }
  };

  return (
    <div className="project-details-page">
      <header className="page-header project-detail-header">
        <div>
          <Link to="/projects" className="back-link">
            <ArrowLeft size={14} /> Back to Applications
          </Link>
          <div className="title-row">
            <h1>{project.name}</h1>
            <span className={`env-badge env-${project.environment}`}>
              {project.environment}
            </span>
          </div>
          <p className="page-subtitle">Target ID: <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{project._id}</code></p>
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="project-detail-layout">
        <div className="details-main-section">
          {/* Metadata Card */}
          <div className="detail-card">
            <h2>Telemetry Target Properties</h2>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Description</span>
                <span className="meta-val">
                  {project.description || 'No description provided.'}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Registration Date</span>
                <span className="meta-val">
                  {new Date(project.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Health Status</span>
                <span className="meta-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--success)' }}>
                  <ShieldCheck size={16} /> Operational
                </span>
              </div>
            </div>
          </div>

          {/* SDK Integration Guide */}
          <div className="detail-card sdk-integration">
            <h2>
              <Terminal size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: 'var(--signal)' }} />
              Developer Integration Studio
            </h2>
            <p className="section-desc">
              Initialize the BugPulse SDK inside your client or server codebase to capture unhandled exceptions in real-time.
            </p>

            <ol className="sdk-steps">
              <li>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <p style={{ margin: 0, fontWeight: 550 }}>1. Install SDK dependency:</p>
                  <div className="segmented-bar" style={{ padding: '2px' }}>
                    {packageManagers.map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        className={`segmented-tab ${activePkgManager === pkg.id ? 'active' : ''}`}
                        onClick={() => setActivePkgManager(pkg.id)}
                        style={{ padding: '3px 8px', fontSize: '0.725rem' }}
                      >
                        {pkg.id}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="code-block-wrapper">
                  <button onClick={handleCopyPkgCmd} className="btn-copy-code" type="button">
                    {pkgCmdCopied ? (
                      <>
                        <Check size={13} style={{ color: 'var(--success)', display: 'inline', marginRight: '4px' }} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} style={{ display: 'inline', marginRight: '4px' }} /> Copy
                      </>
                    )}
                  </button>
                  <pre>
                    <code>{currentPkgObj.cmd}</code>
                  </pre>
                </div>
              </li>

              <li style={{ marginTop: '16px' }}>
                <p style={{ fontWeight: 550 }}>2. Initialize BugPulse at application entrypoint:</p>
                <div className="code-block-wrapper">
                  <button onClick={handleCopySnippet} className="btn-copy-code" type="button">
                    {snippetCopied ? (
                      <>
                        <Check size={13} style={{ color: 'var(--success)', display: 'inline', marginRight: '4px' }} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} style={{ display: 'inline', marginRight: '4px' }} /> Copy Snippet
                      </>
                    )}
                  </button>
                  <pre>
                    <code>{sdkSnippet}</code>
                  </pre>
                </div>
              </li>
            </ol>
          </div>
        </div>

        {/* Sidebar Info & Danger Zone */}
        <div className="details-side-section">
          <div className="detail-card api-key-card">
            <h3>
              <Key size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle', color: 'var(--signal)' }} />
              API Key Credentials
            </h3>
            <p className="card-desc">
              Authenticates payload events emitted by `@bugpulse/sdk`. Keep this private.
            </p>

            <div className="api-key-input-wrapper">
              <input
                type={showApiKey ? 'text' : 'password'}
                readOnly
                value={project.apiKey}
                className="api-key-input"
              />
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '6px 9px' }}
                onClick={() => setShowApiKey(!showApiKey)}
                title={showApiKey ? 'Hide key' : 'Show key'}
              >
                {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                onClick={handleCopyKey}
                className="btn btn-ghost btn-copy"
                type="button"
              >
                {keyCopied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
              </button>
            </div>

            <button
              onClick={handleRegenerateKey}
              className="btn btn-ghost btn-regenerate"
              disabled={regenerating}
              type="button"
              style={{ marginTop: '8px' }}
            >
              {regenerating ? (
                <>
                  <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Regenerating...
                </>
              ) : (
                <>
                  <RefreshCw size={13} /> Regenerate Key
                </>
              )}
            </button>
          </div>

          <div className="detail-card" style={{ borderColor: 'rgba(240, 97, 109, 0.25)', background: 'rgba(240, 97, 109, 0.03)' }}>
            <h3 style={{ color: '#ff8f97', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={15} /> Danger Zone
            </h3>
            <p className="card-desc" style={{ marginTop: '4px', marginBottom: '14px' }}>
              Permanently destroy this application target and purge all associated issue telemetry.
            </p>
            <button
              onClick={handleDeleteProject}
              className="btn btn-danger btn-full"
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Purging...
                </>
              ) : (
                <>
                  <Trash2 size={14} /> Delete Application
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;


