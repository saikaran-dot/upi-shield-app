const express = require('express');
const { authenticate } = require('../middleware/auth');
const datastore = require('../services/datastore');

const router = express.Router();

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// GET /api/quiz/questions?difficulty=All&limit=10
router.get('/questions', authenticate, async (req, res) => {
  try {
    const difficulty = req.query.difficulty || 'All';
    const limit = Math.min(55, Math.max(5, Number(req.query.limit) || 10));
    const pool = await datastore.getQuizQuestions(difficulty);
    const totalInBank = (await datastore.getQuizQuestions('All')).length;
    const selected = shuffle(pool).slice(0, limit).map((q) => ({
      qid: q.qid,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options,
    }));

    return res.json({
      questions: selected,
      poolSize: pool.length,
      totalInBank,
      difficulty,
    });
  } catch (err) {
    console.error('Quiz questions error:', err);
    return res.status(500).json({ error: 'Unable to load quiz questions.' });
  }
});

// POST /api/quiz/submit
router.post('/submit', authenticate, async (req, res) => {
  try {
    const { answers = [], difficulty = 'All', timeTakenSeconds = 0, timedMode = false } = req.body || {};
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'No quiz answers submitted.' });
    }

    const allQuestions = await datastore.getQuizQuestions('All');
    const byId = new Map(allQuestions.map((q) => [q.qid, q]));

    let correctAnswers = 0;
    const breakdown = [];

    for (const item of answers) {
      const q = byId.get(item.qid);
      if (!q) continue;
      const isCorrect = Number(item.selectedIndex) === q.correctIndex;
      if (isCorrect) correctAnswers += 1;
      breakdown.push({
        qid: q.qid,
        question: q.question,
        options: q.options,
        selectedIndex: item.selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
        category: q.category,
        difficulty: q.difficulty,
      });
    }

    const totalQuestions = breakdown.length;
    if (totalQuestions === 0) {
      return res.status(400).json({ error: 'Submitted question IDs were not recognized.' });
    }

    const scorePercent = Math.round((correctAnswers / totalQuestions) * 100);
    const diffMultiplier = difficulty === 'Advanced' ? 3 : difficulty === 'Intermediate' ? 2 : 1.5;
    const pointsAwarded = Math.round(correctAnswers * 10 * diffMultiplier);

    let badgeEarned = null;
    if (scorePercent >= 90 && totalQuestions >= 10) badgeEarned = 'Quiz Master';
    else if (scorePercent >= 75) badgeEarned = 'Cyber Guardian';
    else if (scorePercent >= 50) badgeEarned = 'Cyber Scout';

    const attempt = await datastore.createQuizAttempt({
      userId: req.user.id,
      userName: req.user.name,
      difficulty,
      totalQuestions,
      correctAnswers,
      scorePercent,
      pointsAwarded,
      timeTakenSeconds: Number(timeTakenSeconds) || 0,
      timedMode: Boolean(timedMode),
      badgeEarned,
    });

    await datastore.awardPointsAndBadge(req.user.id, pointsAwarded, badgeEarned);
    await datastore.addActivity(
      req.user.id,
      'quiz',
      `Completed ${difficulty} Quiz (${totalQuestions} Qs)`,
      `Score: ${scorePercent}% (+${pointsAwarded} pts)`
    );

    return res.json({
      attempt,
      correctAnswers,
      totalQuestions,
      scorePercent,
      pointsAwarded,
      badgeEarned,
      certificateEligible: scorePercent >= 60,
      breakdown,
    });
  } catch (err) {
    console.error('Quiz submit error:', err);
    return res.status(500).json({ error: 'Unable to grade quiz submission.' });
  }
});

// GET /api/quiz/history
router.get('/history', authenticate, async (req, res) => {
  try {
    const history = await datastore.getUserQuizAttempts(req.user.id);
    return res.json({ history });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to fetch quiz history.' });
  }
});

// GET /api/quiz/leaderboard
router.get('/leaderboard', authenticate, async (_req, res) => {
  try {
    const leaderboard = await datastore.getLeaderboard(15);
    return res.json({ leaderboard });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load leaderboard.' });
  }
});

module.exports = router;
