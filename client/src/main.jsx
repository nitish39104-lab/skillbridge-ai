import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthModal from './components/AuthModal';
import DashboardView from './components/DashboardView';
import RoadmapView from './components/RoadmapView';
import PlacementView from './components/PlacementView';
import ResumeView from './components/ResumeView';
import './styles.css';

function MainApp() {
  const { user, loading, logout, generateRoadmap } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState(null);

  // Monitor user state for post-login redirect & roadmap generation
  React.useEffect(() => {
    if (user && pendingRedirect) {
      const { tab, branch, goal } = pendingRedirect;
      
      const executeRedirect = async () => {
        try {
          // If the user doesn't have a roadmap yet, or the branch/goal is different from pending
          if (!user.roadmap || user.branch !== branch || user.goal !== goal) {
            await generateRoadmap(branch, goal);
          }
        } catch (err) {
          console.error("Failed to auto-generate roadmap on login:", err);
        } finally {
          setActiveTab(tab);
          setPendingRedirect(null);
        }
      };

      executeRedirect();
    }
  }, [user, pendingRedirect, generateRoadmap]);

  if (loading) {
    return (
      <div className="app-loader-container">
        <div className="loader-spinner"></div>
        <p>Initializing SkillBridge AI Workspace...</p>
      </div>
    );
  }

  // Handle switching tabs with auth checks
  const handleTabSwitch = (tab) => {
    if (!user && tab !== 'dashboard') {
      setShowAuthModal(true);
      return;
    }
    setActiveTab(tab);
  };

  return (
    <main>
      {/* HEADER NAVIGATION */}
      <nav className="no-print">
        <div className="brand" onClick={() => setActiveTab('dashboard')}>
          <span>✦</span> SkillBridge AI
        </div>
        
        {user && (
          <div className="nav-links">
            <button 
              className={activeTab === 'dashboard' ? 'nav-link active' : 'nav-link'} 
              onClick={() => handleTabSwitch('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={activeTab === 'roadmap' ? 'nav-link active' : 'nav-link'} 
              onClick={() => handleTabSwitch('roadmap')}
            >
              Roadmap
            </button>
            <button 
              className={activeTab === 'placement' ? 'nav-link active' : 'nav-link'} 
              onClick={() => handleTabSwitch('placement')}
            >
              Placement Prep
            </button>
            <button 
              className={activeTab === 'resume' ? 'nav-link active' : 'nav-link'} 
              onClick={() => handleTabSwitch('resume')}
            >
              Resume Builder
            </button>
          </div>
        )}

        <div className="nav-auth-controls">
          {user ? (
            <div className="user-profile-nav">
              <span className="user-welcome-nav">Hi, {user.name}</span>
              <button className="ghost logout-btn" onClick={logout}>
                Log Out
              </button>
            </div>
          ) : (
            <button className="primary-btn login-trigger-btn" onClick={() => setShowAuthModal(true)}>
              Login / Sign Up
            </button>
          )}
        </div>
      </nav>

      {/* RENDER ACTIVE TAB */}
      <div className="tab-viewport">
        {activeTab === 'dashboard' && (
          <DashboardView 
            onNavigateToTab={(tab) => handleTabSwitch(tab)} 
            onRequireAuthAndRedirect={(tab, branch, goal) => {
              setPendingRedirect({ tab, branch, goal });
              setShowAuthModal(true);
            }}
          />
        )}
        
        {user ? (
          <>
            {activeTab === 'roadmap' && (
              <RoadmapView 
                onNavigateToDashboard={() => setActiveTab('dashboard')} 
              />
            )}
            {activeTab === 'placement' && <PlacementView />}
            {activeTab === 'resume' && <ResumeView />}
          </>
        ) : (
          activeTab !== 'dashboard' && (
            <div className="auth-gate-banner">
              <h3>Unlock Full Access</h3>
              <p>Please register or sign in to save your customized learning checklist, track daily streaks, and build your resume.</p>
              <button className="primary-btn" onClick={() => setShowAuthModal(true)}>
                Sign In Now
              </button>
            </div>
          )
        )}
      </div>

      {/* AUTHENTICATION PORTAL MODAL */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </main>
  );
}

function Root() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(<Root />);
