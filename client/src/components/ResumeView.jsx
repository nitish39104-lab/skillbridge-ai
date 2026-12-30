import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ResumeView() {
  const { user } = useAuth();
  
  // Suggested certifications based on career goal
  const getCertifications = (goal) => {
    switch (goal) {
      case 'Java Backend Developer':
        return [
          { name: 'Oracle Certified Associate / Professional (Java SE)', authority: 'Oracle' },
          { name: 'Spring Certified Professional', authority: 'VMware / Spring' }
        ];
      case 'Full Stack Developer':
        return [
          { name: 'AWS Certified Developer - Associate', authority: 'Amazon Web Services' },
          { name: 'Meta Front-End Developer Professional Certificate', authority: 'Coursera / Meta' }
        ];
      case 'Data Analyst':
        return [
          { name: 'Google Data Analytics Professional Certificate', authority: 'Coursera / Google' },
          { name: 'Microsoft Certified: Power BI Data Analyst Associate', authority: 'Microsoft' }
        ];
      case 'AI Engineer':
        return [
          { name: 'TensorFlow Developer Certificate', authority: 'TensorFlow' },
          { name: 'DeepLearning.AI Deep Learning Specialization', authority: 'Coursera / DeepLearning.AI' }
        ];
      case 'Embedded Systems Engineer':
        return [
          { name: 'Embedded Systems Professional Certification', authority: 'NPTEL / IIT' },
          { name: 'ARM Accredited Engineer (AAE)', authority: 'ARM' }
        ];
      case 'IoT Developer':
        return [
          { name: 'AWS Certified Alexa Skill Builder / IoT Specialty', authority: 'AWS' },
          { name: 'Internet of Things Specialization', authority: 'Coursera / UC Irvine' }
        ];
      case 'DevOps Engineer':
        return [
          { name: 'AWS Certified DevOps Engineer - Professional', authority: 'Amazon Web Services' },
          { name: 'Certified Kubernetes Administrator (CKA)', authority: 'The Linux Foundation' }
        ];
      default:
        return [
          { name: 'Google IT Support Professional Certificate', authority: 'Google' },
          { name: 'AWS Certified Cloud Practitioner', authority: 'AWS' }
        ];
    }
  };

  // Form Fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('+91 ');
  const [college, setCollege] = useState('Indian Institute of Technology / Local Engineering College');
  const [cgpa, setCgpa] = useState('8.5');
  const [github, setGithub] = useState('https://github.com/username');
  const [linkedin, setLinkedin] = useState('https://linkedin.com/in/username');
  const [selectedSkills, setSelectedSkills] = useState(user?.completedSkills?.join(', ') || 'Git, HTML, CSS, JavaScript');
  
  // Custom Project inputs
  const [project1Title, setProject1Title] = useState('Portfolio Analytics Engine');
  const [project1Desc, setProject1Desc] = useState('Built a responsive dashboards parsing local git commits using ChartJS, React and NodeJS backend.');
  const [project2Title, setProject2Title] = useState('Personal Database Manager');
  const [project2Desc, setProject2Desc] = useState('Developed a student record manager with CRUD functions, using MySQL database schemas and indexing.');

  const certs = getCertifications(user?.goal);

  // Trigger print mode
  const handlePrint = (e) => {
    e.preventDefault();
    window.print();
  };

  // Pre-fill suggested project details
  const prefillProject = (title, desc) => {
    if (!project1Title || project1Title === 'Portfolio Analytics Engine') {
      setProject1Title(title);
      setProject1Desc(desc);
    } else {
      setProject2Title(title);
      setProject2Desc(desc);
    }
  };

  // Local matching of completed skills to suggestible projects
  const getSuggestedProjects = () => {
    const skills = new Set((user?.completedSkills || []).map(s => s.toLowerCase()));
    const suggestions = [];

    if (skills.has('react.js components') || skills.has('frontend web engineering')) {
      suggestions.push({
        title: 'React Dashboard Panel',
        desc: 'A gorgeous dashboard built in React using custom hooks and context API. Analyzes user productivity statistics and displays visual graphics.'
      });
    }
    if (skills.has('node.js & express.js') || skills.has('backend design & database integration') || skills.has('spring boot & database connectivity')) {
      suggestions.push({
        title: 'Task Management REST API',
        desc: 'A secure backend built with token auth, supporting user registration, database CRUD configurations, and query caching mechanisms.'
      });
    }
    if (skills.has('data structures & algorithms (dsa)') || skills.has('programming foundations')) {
      suggestions.push({
        title: 'CLI Algorithm Workbench',
        desc: 'A lightweight console application built to run sorting, search algorithms, and display execution time complexities dynamically.'
      });
    }
    if (skills.has('python & data wrangling') || skills.has('classical machine learning') || skills.has('generative ai & llm systems')) {
      suggestions.push({
        title: 'Predictive Campus Placement Engine',
        desc: 'Implemented using Python (Pandas/Scikit-Learn). Analyzes historical academic variables to estimate student placement probabilities.'
      });
    }
    if (skills.has('microcontroller basics') || skills.has('electronics & programming foundations')) {
      suggestions.push({
        title: 'Smart Room Environment Controller',
        desc: 'Connected Arduino microcontrollers with sensors (I2C protocol) to read telemetry data and control relays based on predefined logic thresholds.'
      });
    }

    // Default suggestions if no matching skills completed
    if (suggestions.length === 0) {
      suggestions.push({
        title: 'GitHub Commit Explorer',
        desc: 'Fetches profile details and commits using GitHub Public API, presenting repository summaries in a clean dashboard UI.'
      });
      suggestions.push({
        title: 'Memory Match game',
        desc: 'An interactive grid-based card matching game designed using HTML, CSS grid frameworks, and local storage state persistence.'
      });
    }

    return suggestions;
  };

  return (
    <div className="resume-container no-print">
      <div className="resume-left-form">
        <div className="resume-section-header">
          <p className="eyebrow-accent">RESUME BUILDER</p>
          <h3>Draft Your Industry Resume</h3>
          <p>Fill out the fields to build a professional CV. The resume includes your completed skills automatically.</p>
        </div>

        {/* Suggested Skills Projects */}
        <div className="resume-recommendations">
          <h4>AI Skills Recommendations</h4>
          
          <div className="rec-section">
            <h5>Recommended Certifications for <em>{user?.goal || 'Developer'}</em>:</h5>
            <ul className="rec-list">
              {certs.map(c => (
                <li key={c.name}>
                  <strong>{c.name}</strong> <span className="authority-lbl">({c.authority})</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rec-section">
            <h5>Projects matching completed skills (Click to add):</h5>
            <div className="rec-projects-grid">
              {getSuggestedProjects().map(p => (
                <button
                  key={p.title}
                  type="button"
                  className="rec-project-btn"
                  onClick={() => prefillProject(p.title, p.desc)}
                >
                  <strong>+ {p.title}</strong>
                  <p>{p.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Builder Form */}
        <form className="resume-inputs-form">
          <div className="form-group-row">
            <div className="form-group">
              <label>FULL NAME</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>EMAIL</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="form-group-row">
            <div className="form-group">
              <label>PHONE</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label>COLLEGE/UNIVERSITY</label>
              <input type="text" value={college} onChange={(e) => setCollege(e.target.value)} />
            </div>
          </div>

          <div className="form-group-row">
            <div className="form-group">
              <label>ACADEMIC CGPA</label>
              <input type="text" value={cgpa} onChange={(e) => setCgpa(e.target.value)} />
            </div>
            <div className="form-group">
              <label>GITHUB PROFILE LINK</label>
              <input type="text" value={github} onChange={(e) => setGithub(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>LINKEDIN PROFILE LINK</label>
            <input type="text" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
          </div>

          <div className="form-group">
            <label>SKILLS (COMMA SEPARATED)</label>
            <textarea 
              rows="3" 
              value={selectedSkills} 
              onChange={(e) => setSelectedSkills(e.target.value)}
            />
            <small>Pre-populated with your verified skills. Customize as needed.</small>
          </div>

          <div className="project-form-section">
            <h4>Project 1 Details</h4>
            <div className="form-group">
              <label>TITLE</label>
              <input type="text" value={project1Title} onChange={(e) => setProject1Title(e.target.value)} />
            </div>
            <div className="form-group">
              <label>DESCRIPTION</label>
              <textarea rows="2" value={project1Desc} onChange={(e) => setProject1Desc(e.target.value)} />
            </div>
          </div>

          <div className="project-form-section">
            <h4>Project 2 Details</h4>
            <div className="form-group">
              <label>TITLE</label>
              <input type="text" value={project2Title} onChange={(e) => setProject2Title(e.target.value)} />
            </div>
            <div className="form-group">
              <label>DESCRIPTION</label>
              <textarea rows="2" value={project2Desc} onChange={(e) => setProject2Desc(e.target.value)} />
            </div>
          </div>

          <button onClick={handlePrint} className="primary-btn print-btn">
            🖨️ Print / Download Resume PDF
          </button>
        </form>
      </div>

      {/* CV LIVE PREVIEW */}
      <div className="resume-right-preview">
        <h4>Live CV Preview</h4>
        
        {/* Printable Resume Document */}
        <div id="printable-resume" className="cv-document">
          <div className="cv-header">
            <h2>{name || 'Student Name'}</h2>
            <div className="cv-meta-links">
              <span>📧 {email}</span>
              <span>📞 {phone}</span>
            </div>
            <div className="cv-socials">
              {github && <span>🔗 GitHub: {github}</span>}
              {linkedin && <span>🔗 LinkedIn: {linkedin}</span>}
            </div>
          </div>

          <div className="cv-section">
            <h4 className="cv-section-title">EDUCATION</h4>
            <div className="cv-item">
              <div className="cv-item-header">
                <strong>{college}</strong>
                <span>Graduation: 2027</span>
              </div>
              <div className="cv-item-sub">
                <span>Branch: {user?.branch || 'Engineering'}</span>
                <span>CGPA: {cgpa}</span>
              </div>
            </div>
          </div>

          <div className="cv-section">
            <h4 className="cv-section-title">TECHNICAL SKILLS</h4>
            <p className="cv-skills-list">{selectedSkills}</p>
          </div>

          <div className="cv-section">
            <h4 className="cv-section-title">ACADEMIC PROJECTS</h4>
            
            {project1Title && (
              <div className="cv-item project-item">
                <strong>{project1Title}</strong>
                <p>{project1Desc}</p>
              </div>
            )}

            {project2Title && (
              <div className="cv-item project-item">
                <strong>{project2Title}</strong>
                <p>{project2Desc}</p>
              </div>
            )}
          </div>

          {certs.length > 0 && (
            <div className="cv-section">
              <h4 className="cv-section-title">RELEVANT CERTIFICATIONS</h4>
              <ul className="cv-certs-list">
                {certs.map(c => (
                  <li key={c.name}>
                    <strong>{c.name}</strong> — {c.authority}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="cv-section">
            <h4 className="cv-section-title">CAREER FOCUS</h4>
            <p>Target Career Goal: <strong>{user?.goal || 'Software Developer'}</strong> (Roadmap verified by SkillBridge AI)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
