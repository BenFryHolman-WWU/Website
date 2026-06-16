import './Projects.css';
import SpinWheel from '../components/SpinWheel';
import projectsData from '../data/projects.json';

// Edit src/data/projects.json to add or update projects.
const sorted = [...projectsData].sort((a, b) => b.date.localeCompare(a.date));

export default function Projects() {
  return (
    <main className="page">
      <h1 className="page-title">Projects</h1>
      <p className="page-subtitle">Things I've built, side projects, experiments, and coursework.</p>

      <div className="projects-grid">
        {sorted.map((project) => (
          <div
            className={`project-card${project.fullWidth ? ' project-card-full' : ''}`}
            key={project.title}
          >
            <div className="project-card-header">
              <h3>{project.title}</h3>
              {project.badge && <span className="project-badge">{project.badge}</span>}
            </div>
            <p>{project.description}</p>
            <div className="project-tags">
              {project.tags.map(tag => (
                <span className="tag" key={tag}>{tag}</span>
              ))}
            </div>
            <div className="project-links">
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  GitHub
                </a>
              )}
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  {project.demoLabel || 'Live Demo'}
                </a>
              )}
            </div>
            {project.jar && <SpinWheel />}
          </div>
        ))}
      </div>
    </main>
  );
}
