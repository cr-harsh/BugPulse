import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects } from '../api/projects';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="projects-page">
      <header className="page-header project-header">
        <div>
          <h1>Projects</h1>
          <p className="page-subtitle">Manage your monitored applications</p>
        </div>
        <Link to="/projects/new" className="btn btn-primary">
          + Create Project
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {projects.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">▣</span>
          <h2>No projects yet</h2>
          <p>Get started by creating your first project to monitor error logs.</p>
          <Link to="/projects/new" className="btn btn-primary">
            Create a Project
          </Link>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project._id} className="project-card">
              <div className="project-card-top">
                <span className={`env-badge env-${project.environment}`}>
                  {project.environment}
                </span>
                <span className="project-date">
                  {new Date(project.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h2 className="project-title">{project.name}</h2>
              <p className="project-desc">
                {project.description || 'No description provided.'}
              </p>
              <div className="project-card-footer">
                <Link to={`/projects/${project._id}`} className="project-view-link">
                  View Details →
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
