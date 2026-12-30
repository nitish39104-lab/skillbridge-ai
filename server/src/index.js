import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { connectDB, getUserByEmail, getUserById, createUser, updateUser } from './db.js';
import { buildRoadmap, supportedGoals } from './roadmaps.js';

const app = express();
const port = process.env.PORT || 5000;
const secret = process.env.JWT_SECRET || 'development-only-secret';

// Allow configured origins (comma-separated) or allow all when CLIENT_ORIGIN is unset
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors(
    allowedOrigins && allowedOrigins.length > 0
      ? { origin: allowedOrigins, credentials: true }
      : undefined
  )
);
app.use(express.json());

// Ensure database is connected before handling API requests (important for serverless cold starts)
app.use(async (_req, _res, next) => {
  await connectDB();
  next();
});

const tokenFor = (user) =>
  jwt.sign({ id: String(user.id || user._id), email: user.email }, secret, { expiresIn: '7d' });

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    branch: user.branch || '',
    goal: user.goal || '',
    completedSkills: user.completedSkills || [],
    dsaCompleted: user.dsaCompleted || [],
    streakCount: user.streakCount || 0,
    lastActiveDate: user.lastActiveDate || null,
    roadmap: user.roadmap || null
  };
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token required.' });
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: 'Authorization token required.' });
    }
    const decoded = jwt.verify(token, secret);
    const user = await getUserById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Please sign in to continue.' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

// Helper to call Gemini or OpenAI APIs
async function getAIResponse(systemPrompt, userPrompt) {
  if (process.env.GEMINI_API_KEY) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: `${systemPrompt}\n\nUser request:\n${userPrompt}` }]
            }
          ],
          generationConfig: systemPrompt.includes('JSON')
            ? { responseMimeType: 'application/json' }
            : undefined
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'Gemini API failed');
      return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (err) {
      console.warn('Gemini request failed, falling back:', err.message);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch(`${process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: systemPrompt.includes('JSON') ? { type: 'json_object' } : undefined
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'OpenAI API failed');
      return data.choices?.[0]?.message?.content || null;
    } catch (err) {
      console.warn('OpenAI request failed:', err.message);
    }
  }

  return null;
}

// Basic Health & Meta
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/meta', (_, res) => res.json({ goals: supportedGoals }));

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  try {
    const existing = await getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ name, email, passwordHash });

    res.status(201).json({
      token: tokenFor(user),
      user: sanitizeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user: ' + err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await getUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    res.json({
      token: tokenFor(user),
      user: sanitizeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in: ' + err.message });
  }
});

// Profile endpoints
app.get('/api/users/profile', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/users/profile', requireAuth, async (req, res) => {
  const { branch, goal } = req.body || {};
  try {
    const updates = {};
    if (branch !== undefined) updates.branch = branch;
    if (goal !== undefined) updates.goal = goal;

    const id = req.user.id || req.user._id;
    const updated = await updateUser(id, updates);
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile: ' + err.message });
  }
});

// Roadmap Management
app.post('/api/roadmap/generate', requireAuth, async (req, res) => {
  const branch = req.body?.branch || req.user.branch || 'CSE';
  const goal = req.body?.goal || req.user.goal || 'Full Stack Developer';

  try {
    let stages = null;

    const aiKeyPresent = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
    if (aiKeyPresent) {
      try {
        const sysPrompt = `You are a high-fidelity learning path AI builder. Generate a personalized, highly structured learning roadmap for an engineering student with branch "${branch}" aiming to become a "${goal}".
Return ONLY a valid JSON object matching this schema. Avoid any extra keys, markdown block tags, or surrounding texts. It must parse cleanly with JSON.parse().
Schema format:
{
  "stages": [
    {
      "title": "Stage Title (e.g. Frontend Basics)",
      "skills": ["Skill name 1", "Skill name 2"],
      "resources": ["Curated resource link 1", "Curated resource link 2"],
      "projects": ["A small practical project idea"]
    }
  ]
}
Generate exactly 4 comprehensive chronological stages. Ensure resources include highly recognizable platforms (like MDN Web Docs, freeCodeCamp, roadmap.sh, LeetCode, or standard GitHub docs).`;

        const aiResponseText = await getAIResponse(
          sysPrompt,
          `Generate learning roadmap for branch: ${branch}, career path: ${goal}`
        );
        if (aiResponseText) {
          const cleanedText = aiResponseText.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanedText);
          if (parsed.stages && Array.isArray(parsed.stages)) {
            stages = parsed.stages;
          }
        }
      } catch (aiErr) {
        console.error('AI Roadmap generation failed, falling back to local roadmaps:', aiErr.message);
      }
    }

    if (!stages) {
      const result = buildRoadmap(branch, goal);
      stages = result.stages;
    }

    const roadmapData = {
      branch,
      goal,
      stages,
      generatedAt: new Date().toISOString()
    };

    const id = req.user.id || req.user._id;
    const updatedUser = await updateUser(id, {
      branch,
      goal,
      roadmap: roadmapData
    });

    res.json({ roadmap: roadmapData, user: sanitizeUser(updatedUser) });
  } catch (err) {
    res.status(500).json({ message: 'Error generating roadmap: ' + err.message });
  }
});

// Toggle skills and update streak
app.post('/api/roadmap/skills/toggle', requireAuth, async (req, res) => {
  const { skill } = req.body || {};
  if (!skill) return res.status(400).json({ message: 'Skill name is required.' });

  try {
    const user = req.user;
    const completedSkills = [...(user.completedSkills || [])];
    const index = completedSkills.indexOf(skill);

    if (index > -1) {
      completedSkills.splice(index, 1);
    } else {
      completedSkills.push(skill);
    }

    let streakCount = user.streakCount || 0;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (!user.lastActiveDate) {
      streakCount = 1;
    } else {
      const lastActive = new Date(user.lastActiveDate);
      const lastActiveDay = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate());
      const diffDays = Math.floor((today - lastActiveDay) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streakCount += 1;
      } else if (diffDays > 1) {
        streakCount = 1;
      }
    }

    const id = user.id || user._id;
    const updated = await updateUser(id, {
      completedSkills,
      streakCount,
      lastActiveDate: now
    });

    res.json({ completedSkills: updated.completedSkills, streakCount: updated.streakCount });
  } catch (err) {
    res.status(500).json({ message: 'Error toggling skill: ' + err.message });
  }
});

// Toggle DSA solved checklist
app.post('/api/roadmap/dsa/toggle', requireAuth, async (req, res) => {
  const { problemId } = req.body || {};
  if (!problemId) return res.status(400).json({ message: 'Problem ID is required.' });

  try {
    const user = req.user;
    const dsaCompleted = [...(user.dsaCompleted || [])];
    const index = dsaCompleted.indexOf(problemId);

    if (index > -1) {
      dsaCompleted.splice(index, 1);
    } else {
      dsaCompleted.push(problemId);
    }

    const id = user.id || user._id;
    const updated = await updateUser(id, { dsaCompleted });

    res.json({ dsaCompleted: updated.dsaCompleted });
  } catch (err) {
    res.status(500).json({ message: 'Error toggling DSA problem: ' + err.message });
  }
});

// AI Mentor Endpoint (Dual Support: Gemini/OpenAI/Fallback)
app.post('/api/mentor', async (req, res) => {
  const question = req.body?.question?.trim();
  const userContext = req.body?.context || '';

  if (!question) return res.status(400).json({ message: 'Ask the mentor a question.' });

  const systemPrompt = `You are SkillBridge AI, a supportive, highly knowledgeable industry career mentor for Indian college students.
You provide constructive, concise, step-by-step guidance on learning, programming, preparation, and tech careers.
Encourage building real projects, practicing on LeetCode/Hackerrank, and studying core concepts like DBMS/OOPs.
If user context is provided, tailor your response to their current learning state, career goal, and branch.
Provide clear markdown answers with simple formatting. Do not invent links; recommend reputable resources like MDN, freeCodeCamp, or official docs.`;

  const userPrompt = `${userContext ? `[Student Profile context]: ${userContext}\n` : ''}Question: ${question}`;

  const aiKeyPresent = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (!aiKeyPresent) {
    let answer = `To help with "${question}":\n\n1. **Learn core basics**: Build simple console apps, understand control structures, and practice regularly.\n2. **Engage in project-based learning**: Move from reading tutorials to writing real apps.\n3. **Practice problem solving**: Sign up on platforms like LeetCode and attempt 1-2 coding problems daily.\n4. **Database knowledge**: Learn SQL joins, indexing, and basic queries.\n\n*Set up OPENAI_API_KEY or GEMINI_API_KEY in your .env file to enable dynamic AI responses!*`;

    if (question.toLowerCase().includes('java')) {
      answer = `Great interest in Java Backend! Here are immediate steps for: "${question}"\n\n- **Understand OOPs**: Focus on Inheritance, Polymorphism, and Encapsulation.\n- **Learn Spring Boot**: It's the standard for Enterprise Java backends.\n- **Connect database**: Work with JDBC, JPA, and Hibernate mapping.\n- **Recommended Resource**: Java MOOC.fi and Spring.io guides.\n\n*Configure an AI API key in your server .env to ask custom questions.*`;
    } else if (question.toLowerCase().includes('react') || question.toLowerCase().includes('front')) {
      answer = `Regarding modern Frontend & React development:\n\n- **Master JS**: Understand callbacks, Promises, async/await, and array methods.\n- **React basics**: Study components, state, props, and standard Hooks (useState, useEffect).\n- **Styling**: Build responsive pages using CSS Flexbox/Grid.\n- **Resource**: React.dev docs and freeCodeCamp React playlists.\n\n*Configure an AI API key in your server .env to ask custom questions.*`;
    }
    return res.json({ answer });
  }

  try {
    const answer = await getAIResponse(systemPrompt, userPrompt);
    if (!answer) {
      throw new Error('No response received from the configured AI providers.');
    }
    res.json({ answer });
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
});

// Return JSON 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Return JSON errors for malformed request bodies or unexpected errors
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
if (!isServerless) {
  connectDB();
  app.listen(port, () => console.log(`SkillBridge API running at http://localhost:${port}`));
}

export default app;
