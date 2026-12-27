const express = require('express');
const { authenticate } = require('../middleware/auth');
const datastore = require('../services/datastore');
const seedData = require('../data/seedData');

const router = express.Router();

// GET /api/learning
router.get('/', authenticate, async (req, res) => {
  try {
    const search = String(req.query.q || '').toLowerCase().trim();
    const category = String(req.query.category || 'All');

    const progress = await datastore.getUserLessonProgress(req.user.id);
    const completedIds = new Set(progress.map((p) => p.lessonId));

    const categories = ['All', ...new Set(seedData.learningTopics.map((t) => t.category))];

    let topics = seedData.learningTopics.map((t) => ({
      ...t,
      completed: completedIds.has(t.id),
    }));

    if (category && category !== 'All') {
      topics = topics.filter((t) => t.category === category);
    }
    if (search) {
      topics = topics.filter(
        (t) =>
          t.title.toLowerCase().includes(search) ||
          t.summary.toLowerCase().includes(search) ||
          t.category.toLowerCase().includes(search) ||
          t.content.toLowerCase().includes(search)
      );
    }

    return res.json({
      topics,
      categories,
      completedCount: completedIds.size,
      totalCount: seedData.learningTopics.length,
      progressPercent: Math.round((completedIds.size / Math.max(1, seedData.learningTopics.length)) * 100),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load learning hub topics.' });
  }
});

// POST /api/learning/:id/complete
router.post('/:id/complete', authenticate, async (req, res) => {
  try {
    const topic = seedData.learningTopics.find((t) => t.id === req.params.id);
    if (!topic) return res.status(404).json({ error: 'Lesson not found.' });

    const before = await datastore.getUserLessonProgress(req.user.id);
    const alreadyDone = before.some((p) => p.lessonId === topic.id);

    await datastore.markLessonComplete(req.user.id, topic.id, topic.title);

    const afterCount = alreadyDone ? before.length : before.length + 1;
    let badge = null;
    if (afterCount >= seedData.learningTopics.length) badge = 'Learning Champion';
    else if (afterCount >= 5) badge = 'Aware Citizen';

    if (!alreadyDone) {
      await datastore.awardPointsAndBadge(req.user.id, 25, badge);
      await datastore.addActivity(req.user.id, 'learning', `Completed: ${topic.title}`, '+25 pts');
    }

    return res.json({
      message: alreadyDone ? 'Lesson already marked completed.' : 'Lesson completed! +25 points awarded.',
      completedCount: afterCount,
      totalCount: seedData.learningTopics.length,
      badgeEarned: !alreadyDone ? badge : null,
      progressPercent: Math.round((afterCount / Math.max(1, seedData.learningTopics.length)) * 100),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update lesson progress.' });
  }
});

module.exports = router;
