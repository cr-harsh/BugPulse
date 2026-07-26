import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProjects } from '../api/projects';

const DashboardPage = () => {
  const { user } = useAuth();
  const [projectCount, setProjectCount] = useState('—');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjectsCount = async () => {
      try {
        const projects = await getProjects();
        setProjectCount(projects.length);
      } catch (err) {
        console.error('Failed to fetch projects count for dashboard:', err);
        setProjectCount('Error');
      } finally {
        setLoading(false);
      }
    };

    fetchProjectsCount();
  }, []);

  const cards = [
    {
      title: 'Projects',
      value: loading ? '...' : projectCount,
      description: 'Monitor multiple applications',
      icon: '▣',
      placeholder: false,
    },
    {
      title: 'Issues',
      value: '—',
      description: 'Grouped error occurrences',
      icon: '⚠',
      placeholder: true,
    },
    {
      title: 'Error Events',
      value: '—',
      description: 'Individual error captures',
      icon: '✕',
      placeholder: true,
    },
    {
      title: 'AI Analyses',
      value: '—',
      description: 'Root-cause insights',
      icon: '⚡',
      placeholder: true,
    },
  ];

  return (
    <div className="dashboard-page">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong>
          </p>
        </div>
      </header>

      <div className="notice-banner">
        <span className="notice-icon">ℹ</span>
        <p>
          Monitoring features will be added in upcoming stages. This dashboard is a
          preview of what&apos;s coming in Stages 2 and 3.
        </p>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.title} className={`stat-card ${card.placeholder ? 'placeholder' : ''}`}>
            <div className="stat-card-header">
              <span className="stat-icon">{card.icon}</span>
              <span className="stat-title">{card.title}</span>
            </div>
            <div className="stat-value">{card.value}</div>
            <p className="stat-description">{card.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
