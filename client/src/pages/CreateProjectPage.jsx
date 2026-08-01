import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createProject } from '../api/projects';
import { FolderPlus, Globe, Layers, Terminal, Loader2 } from 'lucide-react';

const environments = [
  { id: 'production', label: 'Production', icon: Globe, desc: 'Live customer environment' },
  { id: 'staging', label: 'Staging', icon: Layers, desc: 'Pre-release testing env' },
  { id: 'development', label: 'Development', icon: Terminal, desc: 'Local dev sandbox' },
];

const CreateProjectPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    environment: 'production',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) {
      errs.name = 'Project name is required';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  };

  const handleSelectEnv = (envId) => {
    setForm((prev) => ({ ...prev, environment: envId }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');

    try {
      await createProject(form);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-project-page">
      <header className="page-header">
        <div>
          <span className="page-eyebrow">Onboarding</span>
          <h1>Create Project</h1>
          <p className="page-subtitle">Add a new application repository to monitor error events</p>
        </div>
      </header>

      <div className="form-card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Project Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Acme Web Client"
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (Optional)</label>
            <input
              type="text"
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. Core React frontend dashboard application"
            />
          </div>

          <div className="form-group">
            <label htmlFor="environment">Default Environment</label>
            <div className="env-selector-grid">
              {environments.map((env) => {
                const Icon = env.icon;
                const isSelected = form.environment === env.id;
                return (
                  <div
                    key={env.id}
                    className={`env-radio-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectEnv(env.id)}
                  >
                    <Icon size={20} color={isSelected ? 'var(--signal)' : 'var(--text-muted)'} />
                    <span className="env-title">{env.label}</span>
                  </div>
                );
              })}
            </div>
            {/* Hidden native select for fallback compatibility */}
            <select
              id="environment"
              name="environment"
              value={form.environment}
              onChange={handleChange}
              style={{ display: 'none' }}
            >
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
          </div>

          <div className="form-actions">
            <Link to="/projects" className="btn btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Creating...
                </>
              ) : (
                <>
                  <FolderPlus size={16} /> Create Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectPage;

