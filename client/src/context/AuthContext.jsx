import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiFetch } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('sb_token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const logout = () => {
    localStorage.removeItem('sb_token');
    setToken(null);
    setUser(null);
    setError(null);
  };

  // Sync profile when token changes
  const syncProfile = async (currentToken) => {
    const activeToken = currentToken || token;
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { response, data } = await apiFetch('/users/profile', {
        headers: {
          Authorization: `Bearer ${activeToken}`
        }
      });
      if (response.ok && data.user) {
        setUser(data.user);
      } else if (response.status === 401) {
        // Token expired or user no longer exists (e.g. after in-memory restart)
        logout();
      } else {
        setError(data.message || 'Could not load user profile.');
      }
    } catch (err) {
      console.error('Failed to sync user profile:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncProfile();
  }, [token]);

  const login = async (email, password) => {
    setError(null);
    try {
      const { response, data } = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please verify credentials.');
      }
      localStorage.setItem('sb_token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    try {
      const { response, data } = await apiFetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password
        })
      });
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }
      localStorage.setItem('sb_token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateProfile = async (branch, goal) => {
    if (!token) return;
    try {
      const { response, data } = await apiFetch('/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ branch, goal })
      });
      if (response.ok && data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  const generateRoadmap = async (branch, goal) => {
    if (!token) return;
    try {
      const { response, data } = await apiFetch('/roadmap/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ branch, goal })
      });
      if (response.ok && data.roadmap) {
        setUser((prev) => ({
          ...prev,
          branch: data.user.branch,
          goal: data.user.goal,
          roadmap: data.roadmap
        }));
        return data.roadmap;
      }
      throw new Error(data.message || 'Could not generate roadmap.');
    } catch (err) {
      console.error('Failed to generate roadmap:', err);
      throw err;
    }
  };

  const toggleSkill = async (skill) => {
    if (!token) return;
    try {
      const { response, data } = await apiFetch('/roadmap/skills/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ skill })
      });
      if (response.ok) {
        setUser((prev) => ({
          ...prev,
          completedSkills: data.completedSkills,
          streakCount: data.streakCount
        }));
      }
    } catch (err) {
      console.error('Failed to toggle skill:', err);
    }
  };

  const toggleDsa = async (problemId) => {
    if (!token) return;
    try {
      const { response, data } = await apiFetch('/roadmap/dsa/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ problemId })
      });
      if (response.ok) {
        setUser((prev) => ({
          ...prev,
          dsaCompleted: data.dsaCompleted
        }));
      }
    } catch (err) {
      console.error('Failed to toggle DSA item:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        generateRoadmap,
        toggleSkill,
        toggleDsa,
        syncProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
