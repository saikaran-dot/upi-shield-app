const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    phone: { type: String, default: '', trim: true },
    avatarColor: { type: String, default: '#10b981' },
    points: { type: Number, default: 0 },
    badges: { type: [String], default: [] },
    resetTokenHash: { type: String, default: null },
    resetTokenExpires: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const analysisLogSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    sourceType: { type: String, enum: ['sms', 'whatsapp', 'payment_request', 'url'], default: 'sms' },
    inputSnippet: { type: String, required: true, maxlength: 2000 },
    riskLevel: { type: String, enum: ['LOW RISK', 'MEDIUM RISK', 'HIGH RISK'], required: true },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    detectedCategories: { type: [String], default: [] },
    suspiciousKeywords: { type: [String], default: [] },
    explanations: { type: [String], default: [] },
    recommendedSteps: { type: [String], default: [] },
  },
  { timestamps: true }
);

const simulationAttemptSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    scenarioId: { type: String, required: true },
    scenarioTitle: { type: String, required: true },
    selectedOptionId: { type: String, required: true },
    isSafe: { type: Boolean, required: true },
    pointsAwarded: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const quizQuestionSchema = new mongoose.Schema(
  {
    qid: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
  },
  { timestamps: true }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    userName: { type: String, default: 'Guardian' },
    difficulty: { type: String, enum: ['All', 'Beginner', 'Intermediate', 'Advanced'], default: 'All' },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    scorePercent: { type: Number, required: true },
    pointsAwarded: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    timedMode: { type: Boolean, default: false },
    badgeEarned: { type: String, default: null },
  },
  { timestamps: true }
);

const lessonProgressSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    lessonId: { type: String, required: true },
    lessonTitle: { type: String, default: '' },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
lessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

const fraudReportSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true },
    category: { type: String, required: true },
    incidentDate: { type: String, required: true },
    approximateAmount: { type: Number, default: 0 },
    transactionRef: { type: String, default: '', trim: true },
    paymentApp: { type: String, required: true },
    description: { type: String, required: true, maxlength: 4000 },
    evidenceFilename: { type: String, default: null },
    evidenceOriginalName: { type: String, default: null },
    status: {
      type: String,
      enum: ['Documented', 'Under Review (Internal)', 'Action Guidance Provided', 'Closed'],
      default: 'Documented',
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

const alertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
    summary: { type: String, required: true },
    details: { type: String, default: '' },
    sourceName: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    publishedDate: { type: String, required: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    meta: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model('User', userSchema),
  AnalysisLog: mongoose.model('AnalysisLog', analysisLogSchema),
  SimulationAttempt: mongoose.model('SimulationAttempt', simulationAttemptSchema),
  QuizQuestion: mongoose.model('QuizQuestion', quizQuestionSchema),
  QuizAttempt: mongoose.model('QuizAttempt', quizAttemptSchema),
  LessonProgress: mongoose.model('LessonProgress', lessonProgressSchema),
  FraudReport: mongoose.model('FraudReport', fraudReportSchema),
  Alert: mongoose.model('Alert', alertSchema),
  ActivityLog: mongoose.model('ActivityLog', activityLogSchema),
};
