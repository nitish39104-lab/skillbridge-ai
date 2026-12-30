import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

export default function MentorView() {
  const { user, token } = useAuth();

  const [messages, setMessages] = useState([
    {
      sender: 'mentor',
      text: `Hello ${user?.name || 'there'}! I am your SkillBridge AI Career Mentor. Based on your profile, you are studying **${user?.branch || 'Engineering'}** and aiming to become a **${user?.goal || 'Software Developer'}**. Ask me anything about skills, roadmaps, project architectures, or placement prep!`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const questionText = textToSend || inputText;
    if (!questionText.trim()) return;

    if (!textToSend) setInputText('');

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: questionText }]);
    setLoading(true);

    try {
      // Build context
      const completedSkillsText = user?.completedSkills?.length 
        ? user.completedSkills.join(', ') 
        : 'none yet';
      const userContext = `Branch: ${user?.branch || 'N/A'}. Career goal: ${user?.goal || 'N/A'}. Completed skills in roadmap: ${completedSkillsText}.`;

      const { response, data } = await apiFetch('/mentor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          question: questionText,
          context: userContext
        })
      });

      if (response.ok) {
        setMessages(prev => [...prev, { sender: 'mentor', text: data.answer || 'I am ready to help.' }]);
      } else {
        setMessages(prev => [...prev, { sender: 'mentor', text: `Error: ${data.message || 'Could not query mentor.'}` }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'mentor', text: err.message || 'Failed to contact AI Mentor. Ensure your server is running.' }]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    `What are some good capstone projects for a ${user?.goal || 'developer'}?`,
    `How can I balance my ${user?.branch || 'CSE'} syllabus with career skills?`,
    `What databases should I learn for ${user?.goal || 'this role'}?`,
    `Explain the concept of JWT Authentication simply.`
  ];

  // Helper to parse custom markdown inline
  const renderMessageContent = (text) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let content = line;
      
      // Headers
      if (content.startsWith('### ')) {
        return <h4 key={idx}>{content.replace('### ', '')}</h4>;
      }
      if (content.startsWith('## ')) {
        return <h3 key={idx}>{content.replace('## ', '')}</h3>;
      }
      if (content.startsWith('# ')) {
        return <h2 key={idx}>{content.replace('# ', '')}</h2>;
      }

      // Bullets
      if (content.startsWith('- ') || content.startsWith('* ')) {
        const formatted = formatBoldAndCode(content.substring(2));
        return <li key={idx} style={{ marginLeft: '20px', listStyleType: 'disc' }}>{formatted}</li>;
      }

      if (/^\d+\.\s/.test(content)) {
        const match = content.match(/^(\d+)\.\s(.*)/);
        const formatted = formatBoldAndCode(match[2]);
        return <li key={idx} style={{ marginLeft: '20px', listStyleType: 'decimal' }}>{formatted}</li>;
      }

      // Regular paragraph
      return <p key={idx}>{formatBoldAndCode(content)}</p>;
    });
  };

  // Replace **text** with strong, `code` with code tags
  const formatBoldAndCode = (text) => {
    const parts = [];
    let tempText = text;

    // RegEx matches **bold** or `code`
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const splitParts = tempText.split(regex);

    return splitParts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="inline-code">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <div className="mentor-container">
      <div className="mentor-sidebar">
        <h3>AI Career Companion</h3>
        <p>Your AI assistant evaluates your learning streak, completed skills, and goal path to deliver tailored engineering support.</p>
        
        <div className="mentor-prompt-chips">
          <h4>Suggested Questions</h4>
          {sampleQuestions.map((q, idx) => (
            <button 
              key={idx} 
              type="button" 
              className="prompt-chip-btn" 
              onClick={() => handleSend(q)}
              disabled={loading}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="mentor-chat-workspace">
        <div className="chat-messages-scroll">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble-row ${msg.sender === 'user' ? 'bubble-user' : 'bubble-mentor'}`}>
              <div className="chat-avatar">{msg.sender === 'user' ? '👤' : '🤖'}</div>
              <div className="chat-bubble-content">
                <div className="bubble-sender-title">{msg.sender === 'user' ? 'You' : 'SkillBridge Mentor'}</div>
                <div className="bubble-text">{renderMessageContent(msg.text)}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-bubble-row bubble-mentor loading-bubble">
              <div className="chat-avatar">🤖</div>
              <div className="chat-bubble-content">
                <div className="bubble-sender-title">SkillBridge Mentor</div>
                <div className="typing-loader">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form 
          className="chat-input-bar" 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        >
          <input
            type="text"
            placeholder="Type your question here (e.g. Help me debug React routing)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="send-chat-btn" disabled={loading || !inputText.trim()}>
            Send ↗
          </button>
        </form>
      </div>
    </div>
  );
}
