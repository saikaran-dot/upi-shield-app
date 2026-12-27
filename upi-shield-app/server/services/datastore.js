const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { isMongoConnected } = require('../config/db');
const models = require('../models');
const seedData = require('../data/seedData');

const LOCAL_STORE_PATH = path.join(__dirname, '..', 'data', 'local-store.json');

const EMPTY_STATE = () => ({
  users: [],
  analysisLogs: [],
  simulationAttempts: [],
  quizQuestions: [],
  quizAttempts: [],
  lessonProgress: [],
  fraudReports: [],
  alerts: [],
  activityLogs: [],
});

let memState = null;

function ensureLocalLoaded() {
  if (memState) return memState;
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf8'));
      memState = { ...EMPTY_STATE(), ...parsed };
      return memState;
    }
  } catch (err) {
    console.warn('[DB] Failed to read local-store.json, resetting:', err.message);
  }
  memState = EMPTY_STATE();
  return memState;
}

function persistLocal() {
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(memState, null, 2), 'utf8');
  } catch (err) {
    console.error('[DB] Failed to persist local-store.json:', err.message);
  }
}

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function norm(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = String(obj._id || obj.id);
  return obj;
}

async function seedIfNeeded() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@upishield.local').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'Admin@Shield2026!';
  const demoUserEmail = 'demo@upishield.local';
  const demoUserPass = 'User@Shield2026!';

  if (isMongoConnected()) {
    const qCount = await models.QuizQuestion.countDocuments();
    if (qCount === 0) {
      await models.QuizQuestion.insertMany(seedData.quizQuestions);
      console.log(`[Seed] Inserted ${seedData.quizQuestions.length} quiz questions into MongoDB.`);
    }
    const aCount = await models.Alert.countDocuments();
    if (aCount === 0) {
      await models.Alert.insertMany(seedData.alerts);
      console.log(`[Seed] Inserted ${seedData.alerts.length} cybersecurity alerts into MongoDB.`);
    }
    const existingAdmin = await models.User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await models.User.create({
        name: 'UPI SHIELD Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 10),
        role: 'admin',
        points: 1200,
        badges: ['First Scan', 'Quiz Master', 'Simulation Guardian', 'Verified Admin'],
        avatarColor: '#10b981',
      });
    }
    const existingDemo = await models.User.findOne({ email: demoUserEmail });
    if (!existingDemo) {
      await models.User.create({
        name: 'Aarav Sharma',
        email: demoUserEmail,
        passwordHash: await bcrypt.hash(demoUserPass, 10),
        role: 'user',
        points: 420,
        badges: ['First Scan', 'Alert Reader'],
        avatarColor: '#0ea5e9',
      });
    }
    return;
  }

  const state = ensureLocalLoaded();
  let dirty = false;

  if (state.quizQuestions.length < seedData.quizQuestions.length) {
    state.quizQuestions = seedData.quizQuestions.map((q) => ({ ...q, id: q.qid }));
    dirty = true;
  }
  if (state.alerts.length === 0) {
    state.alerts = seedData.alerts.map((a) => ({
      ...a,
      id: newId(),
      createdAt: new Date().toISOString(),
    }));
    dirty = true;
  }
  if (!state.users.some((u) => u.email === adminEmail)) {
    state.users.push({
      id: newId(),
      name: 'UPI SHIELD Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPass, 10),
      role: 'admin',
      phone: '',
      avatarColor: '#10b981',
      points: 1200,
      badges: ['First Scan', 'Quiz Master', 'Simulation Guardian', 'Verified Admin'],
      resetTokenHash: null,
      resetTokenExpires: null,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    });
    dirty = true;
  }
  if (!state.users.some((u) => u.email === demoUserEmail)) {
    const demoId = newId();
    state.users.push({
      id: demoId,
      name: 'Aarav Sharma',
      email: demoUserEmail,
      passwordHash: await bcrypt.hash(demoUserPass, 10),
      role: 'user',
      phone: '',
      avatarColor: '#0ea5e9',
      points: 420,
      badges: ['First Scan', 'Alert Reader'],
      resetTokenHash: null,
      resetTokenExpires: null,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    });
    state.quizAttempts.push({
      id: newId(),
      userId: demoId,
      userName: 'Aarav Sharma',
      difficulty: 'Beginner',
      totalQuestions: 10,
      correctAnswers: 8,
      scorePercent: 80,
      pointsAwarded: 160,
      timeTakenSeconds: 95,
      timedMode: false,
      badgeEarned: 'Cyber Scout',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    });
    state.activityLogs.push(
      {
        id: newId(),
        userId: demoId,
        type: 'scan',
        title: 'Analyzed suspicious KYC SMS',
        meta: 'HIGH RISK • 82%',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: newId(),
        userId: demoId,
        type: 'quiz',
        title: 'Completed Beginner Cybersecurity Quiz',
        meta: 'Score: 80% (+160 pts)',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      }
    );
    dirty = true;
  }

  // Add realistic leaderboard entries if only 2 users
  if (state.quizAttempts.length < 4) {
    const extras = [
      { userName: 'Priya Nair', difficulty: 'Advanced', scorePercent: 95, correctAnswers: 19, totalQuestions: 20, pointsAwarded: 380, timeTakenSeconds: 185 },
      { userName: 'Rohan Kulkarni', difficulty: 'Intermediate', scorePercent: 90, correctAnswers: 9, totalQuestions: 10, pointsAwarded: 270, timeTakenSeconds: 110 },
      { userName: 'Meera Iyer', difficulty: 'Advanced', scorePercent: 85, correctAnswers: 17, totalQuestions: 20, pointsAwarded: 340, timeTakenSeconds: 210 },
    ];
    extras.forEach((e, idx) => {
      state.quizAttempts.push({
        id: newId(),
        userId: `seed-leader-${idx}`,
        ...e,
        timedMode: true,
        badgeEarned: e.scorePercent >= 90 ? 'Quiz Master' : 'Cyber Guardian',
        createdAt: new Date(Date.now() - 86400000 * (idx + 1)).toISOString(),
      });
    });
    dirty = true;
  }

  if (dirty) persistLocal();
}

// ===== USERS =====
async function findUserByEmail(email) {
  const e = String(email || '').toLowerCase().trim();
  if (isMongoConnected()) return norm(await models.User.findOne({ email: e }));
  return norm(ensureLocalLoaded().users.find((u) => u.email === e));
}

async function findUserById(id) {
  if (isMongoConnected()) {
    try {
      return norm(await models.User.findById(id));
    } catch {
      return null;
    }
  }
  return norm(ensureLocalLoaded().users.find((u) => u.id === String(id)));
}

async function findUserByResetTokenHash(tokenHash) {
  if (isMongoConnected()) {
    return norm(
      await models.User.findOne({
        resetTokenHash: tokenHash,
        resetTokenExpires: { $gt: new Date() },
      })
    );
  }
  const now = Date.now();
  return norm(
    ensureLocalLoaded().users.find(
      (u) => u.resetTokenHash === tokenHash && u.resetTokenExpires && new Date(u.resetTokenExpires).getTime() > now
    )
  );
}

async function createUser(data) {
  if (isMongoConnected()) {
    const doc = await models.User.create(data);
    return norm(doc);
  }
  const state = ensureLocalLoaded();
  const user = {
    id: newId(),
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash: data.passwordHash,
    role: data.role || 'user',
    phone: data.phone || '',
    avatarColor: data.avatarColor || '#10b981',
    points: 0,
    badges: [],
    resetTokenHash: null,
    resetTokenExpires: null,
    lastLoginAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  state.users.push(user);
  persistLocal();
  return norm(user);
}

async function updateUser(id, patch) {
  if (isMongoConnected()) {
    return norm(await models.User.findByIdAndUpdate(id, patch, { new: true }));
  }
  const state = ensureLocalLoaded();
  const idx = state.users.findIndex((u) => u.id === String(id));
  if (idx === -1) return null;
  state.users[idx] = { ...state.users[idx], ...patch, updatedAt: new Date().toISOString() };
  persistLocal();
  return norm(state.users[idx]);
}

async function awardPointsAndBadge(userId, pointsDelta = 0, badge = null) {
  const user = await findUserById(userId);
  if (!user) return null;
  const newPoints = (user.points || 0) + pointsDelta;
  const badges = new Set(Array.isArray(user.badges) ? user.badges : []);
  if (badge) badges.add(badge);
  return updateUser(userId, { points: newPoints, badges: [...badges] });
}

async function listUsers() {
  if (isMongoConnected()) {
    const docs = await models.User.find().sort({ createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return [...ensureLocalLoaded().users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(norm);
}

// ===== ACTIVITY LOGS =====
async function addActivity(userId, type, title, meta = '') {
  const entry = { userId: String(userId), type, title, meta };
  if (isMongoConnected()) return norm(await models.ActivityLog.create(entry));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...entry, createdAt: new Date().toISOString() };
  state.activityLogs.unshift(saved);
  if (state.activityLogs.length > 500) state.activityLogs.length = 500;
  persistLocal();
  return norm(saved);
}

async function getUserActivities(userId, limit = 12) {
  if (isMongoConnected()) {
    const docs = await models.ActivityLog.find({ userId: String(userId) }).sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .activityLogs.filter((a) => a.userId === String(userId))
    .slice(0, limit)
    .map(norm);
}

// ===== ANALYSIS LOGS =====
async function createAnalysisLog(data) {
  if (isMongoConnected()) return norm(await models.AnalysisLog.create(data));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...data, createdAt: new Date().toISOString() };
  state.analysisLogs.unshift(saved);
  persistLocal();
  return norm(saved);
}

async function getUserAnalysisLogs(userId, limit = 25) {
  if (isMongoConnected()) {
    const docs = await models.AnalysisLog.find({ userId: String(userId) }).sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .analysisLogs.filter((l) => l.userId === String(userId))
    .slice(0, limit)
    .map(norm);
}

async function countAllAnalysisLogs() {
  if (isMongoConnected()) return models.AnalysisLog.countDocuments();
  return ensureLocalLoaded().analysisLogs.length;
}

// ===== SIMULATIONS =====
async function createSimulationAttempt(data) {
  if (isMongoConnected()) return norm(await models.SimulationAttempt.create(data));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...data, createdAt: new Date().toISOString() };
  state.simulationAttempts.unshift(saved);
  persistLocal();
  return norm(saved);
}

async function getUserSimulationAttempts(userId) {
  if (isMongoConnected()) {
    const docs = await models.SimulationAttempt.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .simulationAttempts.filter((s) => s.userId === String(userId))
    .map(norm);
}

// ===== QUIZ =====
async function getQuizQuestions(difficulty = 'All') {
  const filter = difficulty && difficulty !== 'All' ? { difficulty } : {};
  if (isMongoConnected()) {
    const docs = await models.QuizQuestion.find(filter).lean();
    return docs.map(norm);
  }
  const all = ensureLocalLoaded().quizQuestions;
  return (difficulty && difficulty !== 'All' ? all.filter((q) => q.difficulty === difficulty) : all).map(norm);
}

async function createQuizAttempt(data) {
  if (isMongoConnected()) return norm(await models.QuizAttempt.create(data));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...data, createdAt: new Date().toISOString() };
  state.quizAttempts.unshift(saved);
  persistLocal();
  return norm(saved);
}

async function getUserQuizAttempts(userId) {
  if (isMongoConnected()) {
    const docs = await models.QuizAttempt.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .quizAttempts.filter((a) => a.userId === String(userId))
    .map(norm);
}

async function getLeaderboard(limit = 15) {
  let attempts;
  if (isMongoConnected()) {
    attempts = (await models.QuizAttempt.find().sort({ scorePercent: -1, pointsAwarded: -1 }).limit(100).lean()).map(norm);
  } else {
    attempts = [...ensureLocalLoaded().quizAttempts];
  }
  const bestByUser = new Map();
  for (const a of attempts) {
    const key = a.userId || a.userName;
    const prev = bestByUser.get(key);
    if (!prev || a.pointsAwarded > prev.pointsAwarded || (a.pointsAwarded === prev.pointsAwarded && a.scorePercent > prev.scorePercent)) {
      bestByUser.set(key, {
        userName: a.userName || 'Guardian',
        difficulty: a.difficulty,
        scorePercent: a.scorePercent,
        pointsAwarded: a.pointsAwarded,
        timeTakenSeconds: a.timeTakenSeconds || 0,
        badgeEarned: a.badgeEarned,
        createdAt: a.createdAt,
      });
    }
  }
  return [...bestByUser.values()]
    .sort((a, b) => b.pointsAwarded - a.pointsAwarded || b.scorePercent - a.scorePercent)
    .slice(0, limit);
}

// ===== LEARNING PROGRESS =====
async function markLessonComplete(userId, lessonId, lessonTitle) {
  if (isMongoConnected()) {
    const doc = await models.LessonProgress.findOneAndUpdate(
      { userId: String(userId), lessonId },
      { userId: String(userId), lessonId, lessonTitle, completedAt: new Date() },
      { upsert: true, new: true }
    );
    return norm(doc);
  }
  const state = ensureLocalLoaded();
  const existing = state.lessonProgress.find((p) => p.userId === String(userId) && p.lessonId === lessonId);
  if (existing) return norm(existing);
  const saved = { id: newId(), userId: String(userId), lessonId, lessonTitle, completedAt: new Date().toISOString() };
  state.lessonProgress.push(saved);
  persistLocal();
  return norm(saved);
}

async function getUserLessonProgress(userId) {
  if (isMongoConnected()) {
    const docs = await models.LessonProgress.find({ userId: String(userId) }).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .lessonProgress.filter((p) => p.userId === String(userId))
    .map(norm);
}

// ===== FRAUD REPORTS =====
async function createFraudReport(data) {
  if (isMongoConnected()) return norm(await models.FraudReport.create(data));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  state.fraudReports.unshift(saved);
  persistLocal();
  return norm(saved);
}

async function getUserFraudReports(userId) {
  if (isMongoConnected()) {
    const docs = await models.FraudReport.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return ensureLocalLoaded()
    .fraudReports.filter((r) => r.userId === String(userId))
    .map(norm);
}

async function getAllFraudReports() {
  if (isMongoConnected()) {
    const docs = await models.FraudReport.find().sort({ createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return [...ensureLocalLoaded().fraudReports].map(norm);
}

async function getFraudReportById(id) {
  if (isMongoConnected()) {
    try {
      return norm(await models.FraudReport.findById(id));
    } catch {
      return null;
    }
  }
  return norm(ensureLocalLoaded().fraudReports.find((r) => r.id === String(id)));
}

async function updateFraudReport(id, patch) {
  if (isMongoConnected()) {
    return norm(await models.FraudReport.findByIdAndUpdate(id, patch, { new: true }));
  }
  const state = ensureLocalLoaded();
  const idx = state.fraudReports.findIndex((r) => r.id === String(id));
  if (idx === -1) return null;
  state.fraudReports[idx] = { ...state.fraudReports[idx], ...patch, updatedAt: new Date().toISOString() };
  persistLocal();
  return norm(state.fraudReports[idx]);
}

// ===== ALERTS =====
async function listAlerts() {
  if (isMongoConnected()) {
    const docs = await models.Alert.find().sort({ publishedDate: -1, createdAt: -1 }).lean();
    return docs.map(norm);
  }
  return [...ensureLocalLoaded().alerts]
    .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''))
    .map(norm);
}

async function createAlert(data) {
  if (isMongoConnected()) return norm(await models.Alert.create(data));
  const state = ensureLocalLoaded();
  const saved = { id: newId(), ...data, createdAt: new Date().toISOString() };
  state.alerts.unshift(saved);
  persistLocal();
  return norm(saved);
}

async function deleteAlert(id) {
  if (isMongoConnected()) {
    return models.Alert.findByIdAndDelete(id);
  }
  const state = ensureLocalLoaded();
  const idx = state.alerts.findIndex((a) => a.id === String(id));
  if (idx === -1) return null;
  const [removed] = state.alerts.splice(idx, 1);
  persistLocal();
  return removed;
}

module.exports = {
  seedIfNeeded,
  findUserByEmail,
  findUserById,
  findUserByResetTokenHash,
  createUser,
  updateUser,
  awardPointsAndBadge,
  listUsers,
  addActivity,
  getUserActivities,
  createAnalysisLog,
  getUserAnalysisLogs,
  countAllAnalysisLogs,
  createSimulationAttempt,
  getUserSimulationAttempts,
  getQuizQuestions,
  createQuizAttempt,
  getUserQuizAttempts,
  getLeaderboard,
  markLessonComplete,
  getUserLessonProgress,
  createFraudReport,
  getUserFraudReports,
  getAllFraudReports,
  getFraudReportById,
  updateFraudReport,
  listAlerts,
  createAlert,
  deleteAlert,
};
