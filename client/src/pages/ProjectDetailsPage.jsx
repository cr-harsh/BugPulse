import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProjectById, regenerateApiKey, deleteProject } from '../api/projects';

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyCopied, setKeyCopied] = useState(false);
  const [snippetCopied, setSnippetCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
        <p>Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-not-found">
        <h2>Project Not Found</h2>
        <p>The requested project could not be found or you do not have permission to view it.</p>
        <Link to="/projects" className="btn btn-primary">
          Back to Projects
        </Link>
      </div>
    );
  }

  // Generate dynamic SDK configuration snippet
  const serverEndpoint = `${window.location.protocol}//${window.location.hostname}:5000/api/events`;
  const sdkSnippet = `import BugPulse from '@bugpulse/sdk';

BugPulse.init({
  apiKey: '${project.apiKey}',
  environment: '${project.environment}',
  endpoint: '${serverEndpoint}'
});`;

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
            ← Back to Projects
          </Link>
          <div className="title-row">
            <h1>{project.name}</h1>
            <span className={`env-badge env-${project.environment}`}>
              {project.environment}
            </span>
          </div>
          <p className="page-subtitle">Project ID: {project._id}</p>
        </div>
        <button
          onClick={handleDeleteProject}
          className="btn btn-danger"
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete Project'}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="project-detail-layout">
        <div className="details-main-section">
          {/* Project Details */}
          <div className="detail-card">
            <h2>Project Metadata</h2>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">Description</span>
                <span className="meta-val">
                  {project.description || 'No description provided.'}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Created Date</span>
                <span className="meta-val">
                  {new Date(project.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Updated</span>
                <span className="meta-val">
                  {new Date(project.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* SDK Integration Guide */}
          <div className="detail-card sdk-integration">
            <h2>Integrate the JavaScript SDK</h2>
            <p className="section-desc">
              Follow these simple steps to start monitoring exceptions for this project.
            </p>

            <ol className="sdk-steps">
              <li>
                <p>Install the SDK package using npm:</p>
                <div className="code-block-wrapper">
                  <pre>
                    <code>npm install @bugpulse/sdk</code>
                  </pre>
                </div>
              </li>
              <li>
                <p>Import and initialize the SDK in your application's entrypoint file:</p>
                <div className="code-block-wrapper">
                  <button onClick={handleCopySnippet} className="btn-copy-code" type="button">
                    {snippetCopied ? '✓ Copied' : 'Copy'}
                  </button>
                  <pre>
                    <code>{sdkSnippet}</code>
                  </pre>
                </div>
              </li>
            </ol>
          </div>
        </div>

        {/* Sidebar Info Section */}
        <div className="details-side-section">
          <div className="detail-card api-key-card">
            <h3>API Access Credentials</h3>
            <p className="card-desc">
              Use this key to authenticate error transmissions from the BugPulse SDK.
            </p>

            <div className="api-key-input-wrapper">
              <input
                type="text"
                readOnly
                value={project.apiKey}
                className="api-key-input"
              />
              <button
                onClick={handleCopyKey}
                className="btn btn-ghost btn-copy"
                type="button"
              >
                {keyCopied ? '✓' : 'Copy'}
              </button>
            </div>

            <button
              onClick={handleRegenerateKey}
              className="btn btn-ghost btn-regenerate"
              disabled={regenerating}
              type="button"
            >
              {regenerating ? 'Regenerating...' : 'Regenerate API Key'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;
