import crypto from 'crypto';
import mongoose from 'mongoose';

let isMongo = false;
const inMemoryUsers = new Map();

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  branch: { type: String, default: '' },
  goal: { type: String, default: '' },
  completedSkills: { type: [String], default: [] },
  dsaCompleted: { type: [String], default: [] },
  streakCount: { type: Number, default: 0 },
  lastActiveDate: { type: Date },
  roadmap: { type: Object, default: null }
}, { timestamps: true });

let UserModel;
try {
  UserModel = mongoose.model('User');
} catch {
  UserModel = mongoose.model('User', UserSchema);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('No MONGODB_URI provided. Running in in-memory store mode.');
    return;
  }
  try {
    await mongoose.connect(uri);
    isMongo = true;
    console.log('Successfully connected to MongoDB.');
  } catch (err) {
    console.error('MongoDB connection failed. Falling back to in-memory store. Error:', err.message);
  }
}

export async function getUserByEmail(email) {
  const cleanEmail = normalizeEmail(email);
  if (isMongo) {
    return await UserModel.findOne({ email: cleanEmail }).lean();
  }
  return inMemoryUsers.get(cleanEmail) || null;
}

export async function getUserById(id) {
  if (isMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await UserModel.findById(id).lean();
  }
  for (const user of inMemoryUsers.values()) {
    if (user.id === id) return user;
  }
  return null;
}

export async function createUser({ name, email, passwordHash }) {
  const cleanEmail = normalizeEmail(email);
  const cleanName = String(name || '').trim();
  if (isMongo) {
    const user = new UserModel({ name: cleanName, email: cleanEmail, passwordHash });
    await user.save();
    return user.toObject();
  }

  const user = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    branch: '',
    goal: '',
    completedSkills: [],
    dsaCompleted: [],
    streakCount: 0,
    lastActiveDate: null,
    roadmap: null,
    createdAt: new Date().toISOString()
  };
  inMemoryUsers.set(cleanEmail, user);
  return user;
}

export async function updateUser(id, updates) {
  if (isMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  }

  for (const [email, user] of inMemoryUsers.entries()) {
    if (user.id === id) {
      const updatedUser = { ...user, ...updates };
      inMemoryUsers.set(email, updatedUser);
      return updatedUser;
    }
  }
  return null;
}
