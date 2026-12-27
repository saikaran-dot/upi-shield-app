const express = require('express');
const { authenticate } = require('../middleware/auth');
const datastore = require('../services/datastore');
const seedData = require('../data/seedData');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const [analyses, simulations, quizAttempts, lessonProgress, activities, alerts, user] = await Promise.all([
      datastore.getUserAnalysisLogs(userId, 100),
      datastore.getUserSimulationAttempts(userId),
      datastore.getUserQuizAttempts(userId),
      datastore.getUserLessonProgress(userId),
      datastore.getUserActivities(userId, 8),
      datastore.listAlerts(),
      datastore.findUserById(userId),
    ]);

    const totalScenarios = seedData.simulations.length;
    const completedScenarioIds = new Set(simulations.filter((s) => s.isSafe).map((s) => s.scenarioId));
    const totalLessons = seedData.learningTopics.length;
    const completedLessons = lessonProgress.length;
    const bestQuizScore = quizAttempts.length ? Math.max(...quizAttempts.map((q) => q.scorePercent)) : 0;
    const avgQuizScore = quizAttempts.length
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.scorePercent, 0) / quizAttempts.length)
      : 0;

    // Digital safety score (0-100) based on actual user engagement & awareness
    const scanComponent = Math.min(20, analyses.length * 4);
    const simComponent = Math.round((completedScenarioIds.size / Math.max(1, totalScenarios)) * 30);
    const learnComponent = Math.round((completedLessons / Math.max(1, totalLessons)) * 25);
    const quizComponent = Math.round((bestQuizScore / 100) * 25);
    const digitalSafetyScore = Math.min(100, Math.max(12, scanComponent + simComponent + learnComponent + quizComponent));

    // Risk distribution chart for user's analyzed messages
    const riskBuckets = { 'LOW RISK': 0, 'MEDIUM RISK': 0, 'HIGH RISK': 0 };
    analyses.forEach((a) => {
      if (riskBuckets[a.riskLevel] !== undefined) riskBuckets[a.riskLevel] += 1;
    });
    const riskBreakdown = [
      { name: 'Low Risk', value: riskBuckets['LOW RISK'], color: '#10b981' },
      { name: 'Medium Risk', value: riskBuckets['MEDIUM RISK'], color: '#f59e0b' },
      { name: 'High Risk', value: riskBuckets['HIGH RISK'], color: '#ef4444' },
    ];

    // Quiz trend chart
    const quizTrend = [...quizAttempts]
      .slice(0, 7)
      .reverse()
      .map((q, idx) => ({
        attempt: `#${idx + 1}`,
        score: q.scorePercent,
        difficulty: q.difficulty,
      }));

    // Daily safety tip deterministic by day of year
    const dayIndex = Math.floor(Date.now() / 86400000) % seedData.dailySafetyTips.length;
    const dailyTip = seedData.dailySafetyTips[dayIndex];

    return res.json({
      digitalSafetyScore,
      stats: {
        messagesAnalyzed: analyses.length,
        quizAttemptsCount: quizAttempts.length,
        bestQuizScore,
        avgQuizScore,
        completedLessons,
        totalLessons,
        completedSimulations: completedScenarioIds.size,
        totalSimulations: totalScenarios,
        points: user?.points || 0,
      },
      badges: user?.badges || [],
      recentActivities: activities,
      latestAlerts: alerts.slice(0, 4),
      dailyTip,
      riskBreakdown,
      quizTrend,
      learningProgressPercent: Math.round((completedLessons / Math.max(1, totalLessons)) * 100),
      simulationProgressPercent: Math.round((completedScenarioIds.size / Math.max(1, totalScenarios)) * 100),
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ error: 'Unable to load dashboard data.' });
  }
});

module.exports = router;
