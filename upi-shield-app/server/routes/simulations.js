const express = require('express');
const { authenticate } = require('../middleware/auth');
const datastore = require('../services/datastore');
const seedData = require('../data/seedData');

const router = express.Router();

// GET /api/simulations
router.get('/', authenticate, async (req, res) => {
  try {
    const attempts = await datastore.getUserSimulationAttempts(req.user.id);
    const completedIds = new Set(attempts.filter((a) => a.isSafe).map((a) => a.scenarioId));

    const scenarios = seedData.simulations.map((s) => ({
      id: s.id,
      title: s.title,
      category: s.category,
      difficulty: s.difficulty,
      channel: s.channel,
      sender: s.sender,
      scenario: s.scenario,
      visualCue: s.visualCue,
      options: s.options.map((o) => ({ id: o.id, label: o.label })),
      completed: completedIds.has(s.id),
    }));

    return res.json({
      scenarios,
      completedCount: completedIds.size,
      totalCount: scenarios.length,
      attempts: attempts.slice(0, 20),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load simulation scenarios.' });
  }
});

// POST /api/simulations/:id/submit
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const scenario = seedData.simulations.find((s) => s.id === req.params.id);
    if (!scenario) {
      return res.status(404).json({ error: 'Simulation scenario not found.' });
    }
    const { optionId } = req.body || {};
    const option = scenario.options.find((o) => o.id === optionId);
    if (!option) {
      return res.status(400).json({ error: 'Please select a valid action.' });
    }

    const previousAttempts = await datastore.getUserSimulationAttempts(req.user.id);
    const alreadyMastered = previousAttempts.some((a) => a.scenarioId === scenario.id && a.isSafe);
    const pointsAwarded = option.isSafe && !alreadyMastered ? option.points : 0;

    await datastore.createSimulationAttempt({
      userId: req.user.id,
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      selectedOptionId: option.id,
      isSafe: option.isSafe,
      pointsAwarded,
    });

    const completedAfter = new Set(previousAttempts.filter((a) => a.isSafe).map((a) => a.scenarioId));
    if (option.isSafe) completedAfter.add(scenario.id);
    const badge = completedAfter.size >= 5 ? 'Simulation Guardian' : completedAfter.size >= 1 ? 'Scam Spotter' : null;

    if (pointsAwarded > 0 || badge) {
      await datastore.awardPointsAndBadge(req.user.id, pointsAwarded, badge);
    }

    await datastore.addActivity(
      req.user.id,
      'simulation',
      `Simulation: ${scenario.title}`,
      option.isSafe ? `Safe decision (+${pointsAwarded} pts)` : 'Unsafe choice (educational replay)'
    );

    const safeOption = scenario.options.find((o) => o.isSafe);

    return res.json({
      isSafe: option.isSafe,
      outcome: option.outcome,
      pointsAwarded,
      takeaway: scenario.takeaway,
      recommendedAction: safeOption?.label,
      alreadyMastered,
      badgeEarned: badge,
      completedCount: completedAfter.size,
      totalCount: seedData.simulations.length,
    });
  } catch (err) {
    console.error('Simulation submit error:', err);
    return res.status(500).json({ error: 'Unable to submit simulation choice.' });
  }
});

module.exports = router;
