import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects } from '../api/projects';
import { FolderKanban, Plus, Search, ArrowRight, Calendar, ShieldCheck } from 'lucide-react';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load projects. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchesTab = activeTab === 'all' || project.environment.toLowerCase() === activeTab;
    const query = searchQuery.toLowerCase();
    const matchesQuery =
      project.name.toLowerCase().includes(query) ||
      project.environment.toLowerCase().includes(query) ||
      (project.description && project.description.toLowerCase().includes(query));
    return matchesTab && matchesQuery;
  });

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading project registry...</p>
      </div>
    );
  }

  return (
    <div className="projects-page">
      <header className="page-header project-header">
        <div>
          <span className="page-eyebrow">Monitored Services</span>
          <h1>Applications</h1>
          <p className="page-subtitle">Configure application targets and telemetry credentials</p>
        </div>
        <Link to="/projects/new" className="btn btn-primary">
          <Plus size={16} /> Create Application
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {projects.length > 0 && (
        <div className="toolbar">
          <div className="segmented-bar">
            {['all', 'production', 'staging', 'development'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`segmented-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
                style={{ textTransform: 'capitalize' }}
              >
                {tab === 'all' ? 'All Environments' : tab}
              </button>
            ))}
          </div>

          <div className="search-input-wrapper" style={{ maxWidth: '360px' }}>
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FolderKanban size={24} />
          </div>
          <h2>No applications monitored</h2>
          <p>Get started by registering your first application repository to transmit error telemetry.</p>
          <Link to="/projects/new" className="btn btn-primary">
            <Plus size={16} /> Create Application
          </Link>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={24} />
          </div>
          <h2>No matching applications</h2>
          <p>No projects match your active environment filter or search query.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <div key={project._id} className="project-card">
              <div className="project-card-top">
                <span className={`env-badge env-${project.environment}`}>
                  {project.environment}
                </span>
                <span className="project-date" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} style={{ color: 'var(--success)' }} />
                  Operational
                </span>
              </div>
              <div>
                <h2 className="project-title">{project.name}</h2>
                <p className="project-desc">
                  {project.description || 'No description provided.'}
                </p>
              </div>
              <div className="project-card-footer">
                <span className="project-date" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} />
                  {new Date(project.createdAt).toLocaleDateString()}
                </span>
                <Link to={`/projects/${project._id}`} className="project-view-link">
                  Configure <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;


