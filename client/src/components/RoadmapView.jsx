import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function RoadmapView({ onNavigateToDashboard }) {
  const { user, toggleSkill } = useAuth();
  const roadmap = user?.roadmap;

  if (!roadmap || !roadmap.stages || roadmap.stages.length === 0) {
    return (
      <div className="roadmap-empty-state">
        <div className="empty-icon">🗺️</div>
        <h2>No Career Roadmap Generated</h2>
        <p>Before you begin, choose your engineering branch and career goal on the dashboard to build your custom learning roadmap.</p>
        <button className="primary-btn" onClick={onNavigateToDashboard}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  const completedSkills = new Set(user.completedSkills || []);
  const allSkills = roadmap.stages.flatMap(stage => stage.skills) || [];
  
  // Filter allSkills to make sure only skills actually present in current roadmap are counted
  const activeRoadmapSkills = allSkills.filter(skill => completedSkills.has(skill));
  const completedCount = activeRoadmapSkills.length;
  
  const percentage = allSkills.length 
    ? Math.round((completedCount / allSkills.length) * 100) 
    : 0;

  // Resource link helper
  const getResourceLink = (resourceName) => {
    const isVideo = resourceName.toLowerCase().includes('youtube') || resourceName.toLowerCase().includes('video');
    if (isVideo) {
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(resourceName)}`;
    }
    // Specific documentation overrides
    if (resourceName.toLowerCase().includes('react.dev')) return 'https://react.dev';
    if (resourceName.toLowerCase().includes('mdn')) return 'https://developer.mozilla.org';
    if (resourceName.toLowerCase().includes('spring')) return 'https://spring.io/guides';
    if (resourceName.toLowerCase().includes('baeldung')) return 'https://www.baeldung.com';
    if (resourceName.toLowerCase().includes('mongodb')) return 'https://learn.mongodb.com';
    if (resourceName.toLowerCase().includes('docker')) return 'https://docs.docker.com';
    if (resourceName.toLowerCase().includes('leetcode')) return 'https://leetcode.com/studyplan/leetcode-75/';
    if (resourceName.toLowerCase().includes('sqlbolt')) return 'https://sqlbolt.com';

    return `https://www.google.com/search?q=${encodeURIComponent(resourceName)}`;
  };

  return (
    <div className="roadmap-container">
      <div className="roadmap-header">
        <div>
          <p className="eyebrow-accent">CAREER PATH CURRICULUM</p>
          <h2>{roadmap.goal} Pathway</h2>
          <p className="roadmap-desc">
            Tailored learning milestones matching the <strong>{roadmap.branch}</strong> syllabus context.
          </p>
        </div>
        <div className="roadmap-progress-widget">
          <div className="progress-numbers">
            <span>{completedCount} / {allSkills.length} SKILLS COMPLETED</span>
            <span>{percentage}%</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${percentage}%` }} />
          </div>
        </div>
      </div>

      <div className="roadmap-stages-list">
        {roadmap.stages.map((stage, idx) => {
          // Check if all skills in this stage are completed
          const stageSkills = stage.skills || [];
          const stageCompleted = stageSkills.every(s => completedSkills.has(s));
          const completedInStage = stageSkills.filter(s => completedSkills.has(s)).length;

          return (
            <div 
              key={stage.title} 
              className={`roadmap-stage-card ${stageCompleted ? 'stage-card-completed' : ''}`}
            >
              <div className="stage-side-marker">
                <div className="stage-index-orb">
                  {stageCompleted ? '✓' : `0${idx + 1}`}
                </div>
                {idx < roadmap.stages.length - 1 && <div className="stage-connector-line" />}
              </div>

              <div className="stage-card-content">
                <div className="stage-card-header">
                  <div>
                    <h3>{stage.title}</h3>
                    <span className="stage-badge">
                      Stage {idx + 1} • {completedInStage} of {stageSkills.length} Completed
                    </span>
                  </div>
                </div>

                <p className="stage-section-title">CHALLENGE SKILLS</p>
                <div className="stage-skills-grid">
                  {stageSkills.map(skill => {
                    const isDone = completedSkills.has(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`skill-check-btn ${isDone ? 'skill-done' : ''}`}
                      >
                        <span className="checkbox-indicator">{isDone ? '✓' : ''}</span>
                        <span className="skill-name-text">{skill}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="stage-resources-section">
                  <p className="stage-section-title">CURATED STUDY RESOURCES</p>
                  <div className="stage-resources-grid">
                    {(stage.resources || []).map(resource => (
                      <a 
                        key={resource}
                        href={getResourceLink(resource)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="resource-item-card"
                      >
                        <span className="resource-icon">
                          {resource.toLowerCase().includes('youtube') || resource.toLowerCase().includes('video') ? '🎥' : '📖'}
                        </span>
                        <div className="resource-info">
                          <span className="resource-name">{resource}</span>
                          <span className="resource-action-link">Open Learning Material ↗</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {stage.projects && stage.projects.length > 0 && (
                  <div className="stage-projects-box">
                    <span className="project-badge">CAPSTONE BUILD</span>
                    <div className="project-detail">
                      <strong>{stage.projects[0]}</strong>
                      <p>Build this project to consolidate your learning from Stage {idx + 1}. Showcases these skills on your resume.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
