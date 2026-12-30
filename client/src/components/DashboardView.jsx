import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const branchOptions = ['CSE', 'AI & ML', 'ECE', 'IT'];
const goalsByBranch = {
  CSE: ['Java Backend Developer', 'Full Stack Developer', 'Data Analyst', 'AI Engineer', 'DevOps Engineer'],
  'AI & ML': ['AI Engineer', 'Data Analyst', 'Full Stack Developer'],
  ECE: ['Embedded Systems Engineer', 'IoT Developer', 'AI Engineer'],
  IT: ['Full Stack Developer', 'Java Backend Developer', 'Data Analyst', 'DevOps Engineer']
};

export default function DashboardView({ onNavigateToTab, onRequireAuthAndRedirect }) {
  const { user, generateRoadmap } = useAuth();
  
  const [selectedBranch, setSelectedBranch] = useState('CSE');
  const [selectedGoal, setSelectedGoal] = useState('Java Backend Developer');
  const [generating, setGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Synchronize state when user loads or updates
  React.useEffect(() => {
    if (user?.branch) {
      setSelectedBranch(user.branch);
    }
    if (user?.goal) {
      setSelectedGoal(user.goal);
    }
  }, [user]);

  const handleBranchChange = (branch) => {
    setSelectedBranch(branch);
    const availableGoals = goalsByBranch[branch] || [];
    setSelectedGoal(availableGoals[0] || '');
  };

  const handleCardClick = (tab) => {
    if (!user) {
      if (onRequireAuthAndRedirect) {
        onRequireAuthAndRedirect(tab, selectedBranch, selectedGoal);
      }
    } else {
      if (onNavigateToTab) {
        onNavigateToTab(tab);
      }
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuthAndRedirect) {
        onRequireAuthAndRedirect('roadmap', selectedBranch, selectedGoal);
      }
      return;
    }
    setGenerating(true);
    setSuccessMsg('');
    try {
      await generateRoadmap(selectedBranch, selectedGoal);
      setSuccessMsg('Roadmap updated successfully!');
      setTimeout(() => {
        setSuccessMsg('');
        if (onNavigateToTab) onNavigateToTab('roadmap');
      }, 1000);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  // Calculations
  const roadmap = user?.roadmap;
  const allSkills = roadmap?.stages?.flatMap(stage => stage.skills) || [];
  const completedCount = user?.completedSkills?.length || 0;
  const doneSkillsSet = new Set(user?.completedSkills || []);
  
  // Filter allSkills to make sure only skills actually present in current roadmap are counted
  const activeRoadmapSkills = allSkills.filter(skill => doneSkillsSet.has(skill));
  const activeCompletedCount = activeRoadmapSkills.length;

  const percentage = allSkills.length 
    ? Math.round((activeCompletedCount / allSkills.length) * 100) 
    : 0;

  // Next skill to learn
  const nextSkill = allSkills.find(skill => !doneSkillsSet.has(skill)) || 'All Skills Completed! 🎉';

  return (
    <div className="dashboard-container">
      <div className="dashboard-hero">
        <div className="dashboard-hero-content">
          <p className="eyebrow-accent">WELCOME BACK, {user?.name?.toUpperCase() || 'STUDENT'}</p>
          <h1>From college syllabus<br />to <em>industry-ready.</em></h1>
          <p className="lead-text">
            Generate your personalized, branch-specific career curriculum. Access curated learning materials, track your progress, and get guidance from our AI mentor.
          </p>

          {/* Quick onboarding form */}
          <form className="dashboard-onboard-form" onSubmit={handleGenerate}>
            <div className="form-row">
              <div className="input-group">
                <label>YOUR BRANCH</label>
                <select 
                  value={selectedBranch} 
                  onChange={(e) => handleBranchChange(e.target.value)}
                >
                  {branchOptions.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div className="input-group">
                <label>CAREER GOAL</label>
                <select 
                  value={selectedGoal} 
                  onChange={(e) => setSelectedGoal(e.target.value)}
                >
                  {(goalsByBranch[selectedBranch] || []).map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="primary-btn pulse-glow" disabled={generating}>
              {generating ? 'Architecting Path...' : roadmap ? 'Regenerate Learning Path' : 'Build My Roadmap'}
            </button>
            {successMsg && <span className="onboard-success-msg">{successMsg}</span>}
          </form>
        </div>

        {/* Stats card widget */}
        <div className="dashboard-stats-card">
          <div className="stats-card-header">
            <span>WEEKLY PROGRESS</span>
            <div className="streak-indicator">
              <span className="fire-icon">🔥</span> {user?.streakCount || 0} Day Streak
            </div>
          </div>

          <div className="stats-circle-container">
            <div className="radial-progress" style={{ '--pct': percentage }}>
              <div className="radial-inner">
                <span className="percentage-num">{percentage}%</span>
                <span className="percentage-label">Completed</span>
              </div>
            </div>
          </div>

          <div className="stats-card-details">
            <div className="stat-row">
              <span>Goal Profile:</span>
              <strong>{user?.goal || 'Not selected'}</strong>
            </div>
            <div className="stat-row">
              <span>Skills Unlocked:</span>
              <strong>{activeCompletedCount} of {allSkills.length}</strong>
            </div>
            <div className="stat-row next-focus-row">
              <span>Next Skill to Master:</span>
              <strong className="glowing-text">{nextSkill}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Info Sections */}
      <div className="dashboard-grid">
        <div className="dashboard-info-box" onClick={() => handleCardClick('roadmap')}>
          <div className="info-icon-box">🗺️</div>
          <h3>Custom Roadmap</h3>
          <p>
            An interactive learning curriculum constructed specifically for your branch and role. Learn backend engineering, full-stack, data analytics, embedded hardware, or cloud devops sequentially.
          </p>
        </div>
        <div className="dashboard-info-box" onClick={() => handleCardClick('placement')}>
          <div className="info-icon-box">💼</div>
          <h3>Placement Preparation</h3>
          <p>
            Ace your university placement. Review standard Data Structures and Algorithms sheets, prepare common interview questions, study aptitude resources, and inspect company paths.
          </p>
        </div>
      </div>

    </div>
  );
}
