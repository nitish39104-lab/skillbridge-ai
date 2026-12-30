import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    if (!email || !password || (!isLogin && !name)) {
      setFormError('Please fill out all fields.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
    } catch (err) {
      setFormError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <button className="auth-close" onClick={onClose}>&times;</button>
        <div className="auth-header">
          <h2>SkillBridge AI</h2>
          <p>{isLogin ? 'Sign in to access your custom career path' : 'Create an account to build your roadmap'}</p>
        </div>

        <div className="auth-tabs">
          <button 
            type="button" 
            className={isLogin ? 'active-tab' : ''} 
            onClick={() => { setIsLogin(true); setFormError(''); }}
          >
            Login
          </button>
          <button 
            type="button" 
            className={!isLogin ? 'active-tab' : ''} 
            onClick={() => { setIsLogin(false); setFormError(''); }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {formError && <div className="auth-error">{formError}</div>}

          {!isLogin && (
            <div className="form-group">
              <label>FULL NAME</label>
              <input 
                type="text" 
                placeholder="e.g. Rahul Sharma" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
              />
            </div>
          )}

          <div className="form-group">
            <label>EMAIL ADDRESS</label>
            <input 
              type="email" 
              placeholder="name@college.edu" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>PASSWORD</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              type="button" 
              className="link-btn" 
              onClick={() => { setIsLogin(!isLogin); setFormError(''); }}
            >
              {isLogin ? 'Register now' : 'Log in here'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
