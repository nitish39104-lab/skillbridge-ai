import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const dsaQuestions = [
  // Arrays & Strings
  { id: 'dsa_1', title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', link: 'https://leetcode.com/problems/two-sum/' },
  { id: 'dsa_2', title: 'Maximum Subarray (Kadane)', topic: 'Arrays', difficulty: 'Medium', link: 'https://leetcode.com/problems/maximum-subarray/' },
  { id: 'dsa_3', title: 'Best Time to Buy and Sell Stock', topic: 'Arrays', difficulty: 'Easy', link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
  { id: 'dsa_4', title: 'Reverse String', topic: 'Strings', difficulty: 'Easy', link: 'https://leetcode.com/problems/reverse-string/' },
  { id: 'dsa_5', title: 'Valid Anagram', topic: 'Strings', difficulty: 'Easy', link: 'https://leetcode.com/problems/valid-anagram/' },
  { id: 'dsa_6', title: 'Longest Substring Without Repeating Characters', topic: 'Strings', difficulty: 'Medium', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
  // Linked Lists
  { id: 'dsa_7', title: 'Reverse a Linked List', topic: 'Linked List', difficulty: 'Easy', link: 'https://leetcode.com/problems/reverse-linked-list/' },
  { id: 'dsa_8', title: 'Detect Cycle in Linked List', topic: 'Linked List', difficulty: 'Easy', link: 'https://leetcode.com/problems/linked-list-cycle/' },
  { id: 'dsa_9', title: 'Merge Two Sorted Lists', topic: 'Linked List', difficulty: 'Easy', link: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
  // Stacks & Queues
  { id: 'dsa_10', title: 'Valid Parentheses', topic: 'Stacks & Queues', difficulty: 'Easy', link: 'https://leetcode.com/problems/valid-parentheses/' },
  { id: 'dsa_11', title: 'Implement Queue using Stacks', topic: 'Stacks & Queues', difficulty: 'Easy', link: 'https://leetcode.com/problems/implement-queue-using-stacks/' },
  // Trees & Graphs
  { id: 'dsa_12', title: 'Maximum Depth of Binary Tree', topic: 'Trees', difficulty: 'Easy', link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
  { id: 'dsa_13', title: 'Invert Binary Tree', topic: 'Trees', difficulty: 'Easy', link: 'https://leetcode.com/problems/invert-binary-tree/' },
  { id: 'dsa_14', title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', link: 'https://leetcode.com/problems/number-of-islands/' },
  // Dynamic Programming
  { id: 'dsa_15', title: 'Climbing Stairs', topic: 'Dynamic Programming', difficulty: 'Easy', link: 'https://leetcode.com/problems/climbing-stairs/' },
  { id: 'dsa_16', title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium', link: 'https://leetcode.com/problems/coin-change/' }
];

const interviewQA = [
  {
    question: 'What are the main principles of OOPs?',
    answer: 'The four pillars are:\n1. Encapsulation: Binding data and methods into a single unit (class) and restricting direct access.\n2. Inheritance: Acquiring properties and behaviors from a parent class.\n3. Polymorphism: Performing a single action in different ways (Method Overloading & Overriding).\n4. Abstraction: Hiding implementation details and showing only essential interfaces.'
  },
  {
    question: 'Explain the difference between Primary Key, Unique Key, and Foreign Key.',
    answer: '- Primary Key: Uniquely identifies a record in a table. Cannot be NULL. Only one per table.\n- Unique Key: Uniquely identifies records, but can accept a single NULL value. Multiple unique keys are allowed.\n- Foreign Key: A column that establishes a link between data in two tables, referencing the Primary Key of another table to maintain referential integrity.'
  },
  {
    question: 'What is a deadlock in OS, and what are its four necessary conditions?',
    answer: 'A deadlock is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource held by some other process. The four Coffman conditions are:\n1. Mutual Exclusion: At least one resource must be held in non-shareable mode.\n2. Hold and Wait: A process holds resources and waits for others.\n3. No Preemption: Resources cannot be forcibly taken from a process.\n4. Circular Wait: Processes form a closed chain where each waits for the next.'
  },
  {
    question: 'What is the OSI Model, and list its 7 layers.',
    answer: 'The OSI (Open Systems Interconnection) model is a conceptual framework that standardizes communication functions. The 7 layers are:\n1. Physical Layer\n2. Data Link Layer\n3. Network Layer\n4. Transport Layer\n5. Session Layer\n6. Presentation Layer\n7. Application Layer'
  }
];

const companyPaths = {
  'Service MNCs': {
    target: 'TCS, Infosys, Wipro, Cognizant, Accenture',
    focus: 'Aptitude tests, Basic Coding (Strings/Arrays), OOP Concepts, Resume Review.',
    roadmap: [
      'Aptitude Speed Test: Practise quantitative questions, percentages, time-work, logic puzzles.',
      'Coding Basics: Master basic array and string functions in C++, Java, or Python (like checking primes, palindromes, sorting).',
      'Core Knowledge: Revise OOPs basics, DBMS terms, and your final year project details.',
      'Mock Interviews: Practise self-introductions and standard HR situational questions.'
    ]
  },
  'Product Tech Giants': {
    target: 'Amazon, Microsoft, Google, Adobe',
    focus: 'Core DSA (Trees, Graphs, DP), System Design, Scalability, Analytical Skills.',
    roadmap: [
      'DSA Mastery: Solve LeetCode Medium/Hard questions. Focus on DFS/BFS, Dynamic Programming, and Heap algorithms.',
      'Mock System Design: Understand client-server architectures, load balancers, caching, and database scaling.',
      'CS Fundamentals: Master process sync, memory paging in OS, and TCP/UDP socket internals.',
      'Behavioral Rounds: Structure stories using the STAR method (Situation, Task, Action, Result) targeting corporate leadership principles.'
    ]
  },
  'High-Growth Startups': {
    target: 'Razorpay, Paytm, PhonePe, Zomato, Swiggy',
    focus: 'Language internals, Project Architecture, REST APIs, Complex SQL Queries, Dynamic Problem Solving.',
    roadmap: [
      'Framework Deep-dive: Master asynchronous event loops, hooks (in JS), concurrency or dependency injection (in Java).',
      'API & DB Skills: Practise writing clean, relational DB schemas, SQL indexes, REST endpoints, and understanding caching (Redis).',
      'Design Patterns: Learn MVC, Singleton, Factory, and Observer patterns.',
      'Practical DSA: Solve real-world algorithm scenarios rather than theoretical recursion sheets.'
    ]
  }
};

export default function PlacementView() {
  const { user, toggleDsa } = useAuth();
  const dsaCompleted = new Set(user?.dsaCompleted || []);

  const [activePrepTab, setActivePrepTab] = useState('dsa'); // dsa, aptitude, qa, company
  const [selectedCompanyCat, setSelectedCompanyCat] = useState('Service MNCs');
  const [openQAIdx, setOpenQAIdx] = useState(null);

  // DSA Stats
  const completedDsaCount = dsaQuestions.filter(q => dsaCompleted.has(q.id)).length;
  const dsaPercentage = Math.round((completedDsaCount / dsaQuestions.length) * 100);

  return (
    <div className="placement-container">
      <div className="placement-header-banner">
        <p className="eyebrow-accent">CRACK CAMPUS INTERVIEWS</p>
        <h2>Placement Preparation Center</h2>
        <p>A comprehensive toolbox with a curated DSA checklist, CS theory questions, and company-specific resources.</p>

        {/* Tab navigation */}
        <div className="placement-nav-tabs">
          <button 
            className={activePrepTab === 'dsa' ? 'active-tab' : ''} 
            onClick={() => setActivePrepTab('dsa')}
          >
            DSA Checklist
          </button>
          <button 
            className={activePrepTab === 'aptitude' ? 'active-tab' : ''} 
            onClick={() => setActivePrepTab('aptitude')}
          >
            Aptitude Hub
          </button>
          <button 
            className={activePrepTab === 'qa' ? 'active-tab' : ''} 
            onClick={() => setActivePrepTab('qa')}
          >
            Technical Q&A
          </button>
          <button 
            className={activePrepTab === 'company' ? 'active-tab' : ''} 
            onClick={() => setActivePrepTab('company')}
          >
            Company roadmaps
          </button>
        </div>
      </div>

      <div className="placement-body-section">
        {/* DSA CHECKLIST TAB */}
        {activePrepTab === 'dsa' && (
          <div className="dsa-checklist-panel">
            <div className="dsa-panel-top">
              <div>
                <h3>Essential DSA Sheet</h3>
                <p>Track your practice on LeetCode. Hand-picked questions matching popular campus interview syllabus requirements.</p>
              </div>
              <div className="dsa-status-counter">
                <strong>{completedDsaCount} / {dsaQuestions.length} Done</strong>
                <div className="mini-progress-track">
                  <div className="mini-progress-fill" style={{ width: `${dsaPercentage}%` }} />
                </div>
              </div>
            </div>

            <div className="dsa-table-wrapper">
              <table className="dsa-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>Done</th>
                    <th>Problem Name</th>
                    <th>Topic</th>
                    <th>Difficulty</th>
                    <th style={{ width: '120px' }}>Solve</th>
                  </tr>
                </thead>
                <tbody>
                  {dsaQuestions.map(q => {
                    const isDone = dsaCompleted.has(q.id);
                    return (
                      <tr key={q.id} className={isDone ? 'row-done' : ''}>
                        <td>
                          <input 
                            type="checkbox" 
                            checked={isDone} 
                            onChange={() => toggleDsa(q.id)} 
                          />
                        </td>
                        <td><strong>{q.title}</strong></td>
                        <td><span className="topic-badge">{q.topic}</span></td>
                        <td>
                          <span className={`diff-badge diff-${q.difficulty.toLowerCase()}`}>
                            {q.difficulty}
                          </span>
                        </td>
                        <td>
                          <a 
                            href={q.link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="solve-link"
                          >
                            Solve on LC ↗
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* APTITUDE HUB TAB */}
        {activePrepTab === 'aptitude' && (
          <div className="aptitude-panel">
            <h3>Curated Aptitude Resources</h3>
            <p className="section-desc">Many companies run initial elimination rounds focusing on analytical, quantitative, and logical skills.</p>

            <div className="aptitude-links-grid">
              <div className="aptitude-resource-card">
                <div className="card-top">
                  <span className="resource-tag">PRACTISE</span>
                  <h4>IndiaBIX</h4>
                </div>
                <p>The largest repository of free Quantitative, Logical Reasoning, and Verbal Ability practice questions with step-by-step solutions.</p>
                <a href="https://www.indiabix.com" target="_blank" rel="noopener noreferrer" className="ghost-btn">Open Website ↗</a>
              </div>

              <div className="aptitude-resource-card">
                <div className="card-top">
                  <span className="resource-tag">CONCEPTS</span>
                  <h4>GeeksforGeeks Aptitude</h4>
                </div>
                <p>Covers detailed mathematical formulas, shortcuts for calculations, and standard test patterns with illustrative examples.</p>
                <a href="https://www.geeksforgeeks.org/aptitude-questions-and-answers/" target="_blank" rel="noopener noreferrer" className="ghost-btn">Open Website ↗</a>
              </div>

              <div className="aptitude-resource-card">
                <div className="card-top">
                  <span className="resource-tag">VIDEO TUTORIALS</span>
                  <h4>CareerRide Playlist</h4>
                </div>
                <p>Popular YouTube playlists that break down aptitude tricks, shortcuts, and logic reasoning principles for campus recruitments.</p>
                <a href="https://www.youtube.com/results?search_query=career+ride+aptitude" target="_blank" rel="noopener noreferrer" className="ghost-btn">Watch Playlists ↗</a>
              </div>
            </div>

            <div className="aptitude-syllabus-guide">
              <h4>Core Aptitude Pillars to Prepare</h4>
              <div className="syllabus-grid">
                <div>
                  <h5>Quantitative</h5>
                  <ul>
                    <li>Percentages & Profit/Loss</li>
                    <li>Time, Speed & Distance</li>
                    <li>Ratios & Proportions</li>
                    <li>Permutations & Probability</li>
                  </ul>
                </div>
                <div>
                  <h5>Logical Reasoning</h5>
                  <ul>
                    <li>Blood Relations</li>
                    <li>Coding-Decoding</li>
                    <li>Seating Arrangements</li>
                    <li>Syllogisms</li>
                  </ul>
                </div>
                <div>
                  <h5>Verbal Ability</h5>
                  <ul>
                    <li>Sentence Correction</li>
                    <li>Reading Comprehension</li>
                    <li>Synonyms/Antonyms</li>
                    <li>Idioms & Phrases</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TECHNICAL Q&A TAB */}
        {activePrepTab === 'qa' && (
          <div className="qa-panel">
            <h3>Core CS Theory Revision</h3>
            <p className="section-desc">Quickly revise important subjects that form the backbone of technical interview rounds.</p>

            <div className="qa-list">
              {interviewQA.map((item, idx) => {
                const isOpen = openQAIdx === idx;
                return (
                  <div key={idx} className="qa-card">
                    <button 
                      type="button" 
                      className="qa-trigger" 
                      onClick={() => setOpenQAIdx(isOpen ? null : idx)}
                    >
                      <span>Q: {item.question}</span>
                      <span className="expand-indicator">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="qa-body">
                        <pre className="qa-answer-text">{item.answer}</pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* COMPANY ROADMAPS TAB */}
        {activePrepTab === 'company' && (
          <div className="company-panel">
            <div className="company-selector-bar">
              {Object.keys(companyPaths).map(catName => (
                <button
                  key={catName}
                  type="button"
                  className={selectedCompanyCat === catName ? 'active-company-btn' : ''}
                  onClick={() => setSelectedCompanyCat(catName)}
                >
                  {catName}
                </button>
              ))}
            </div>

            <div className="company-detail-card">
              <span className="card-lbl">TARGET FIRMS</span>
              <h3>{companyPaths[selectedCompanyCat].target}</h3>
              
              <div className="highlight-box">
                <strong>Prep Focus:</strong> {companyPaths[selectedCompanyCat].focus}
              </div>

              <div className="company-timeline">
                <h4>Chronological Action Items</h4>
                <ol>
                  {companyPaths[selectedCompanyCat].roadmap.map((step, idx) => (
                    <li key={idx}>
                      <span className="step-num">{idx + 1}</span>
                      <p>{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
