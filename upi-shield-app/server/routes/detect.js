const express = require('express');
const { authenticate } = require('../middleware/auth');
const { analyzeMessage } = require('../services/scamDetector');
const datastore = require('../services/datastore');

const router = express.Router();

// POST /api/detect/analyze
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const { text, sourceType = 'sms' } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Please paste a suspicious message, payment request, or URL to analyze.' });
    }
    const allowedSources = ['sms', 'whatsapp', 'payment_request', 'url'];
    const cleanSource = allowedSources.includes(sourceType) ? sourceType : 'sms';
    const result = analyzeMessage(String(text).slice(0, 4000), cleanSource);

    const snippet = String(text).trim().slice(0, 260);
    await datastore.createAnalysisLog({
      userId: req.user.id,
      sourceType: cleanSource,
      inputSnippet: snippet,
      riskLevel: result.riskLevel,
      riskScore: result.riskScore,
      detectedCategories: result.detectedCategories,
      suspiciousKeywords: result.suspiciousKeywords,
      explanations: result.explanations,
      recommendedSteps: result.recommendedSteps,
    });

    const userLogs = await datastore.getUserAnalysisLogs(req.user.id, 5);
    const badge = userLogs.length >= 1 ? 'First Scan' : null;
    await datastore.awardPointsAndBadge(req.user.id, 10, badge);
    await datastore.addActivity(
      req.user.id,
      'scan',
      `Scanned ${cleanSource.replace('_', ' ').toUpperCase()}`,
      `${result.riskLevel} • ${result.riskScore}%`
    );

    return res.json(result);
  } catch (err) {
    console.error('Detect error:', err);
    return res.status(500).json({ error: 'Unable to complete scam analysis.' });
  }
});

// GET /api/detect/history
router.get('/history', authenticate, async (req, res) => {
  try {
    const history = await datastore.getUserAnalysisLogs(req.user.id, 20);
    return res.json({ history });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to fetch analysis history.' });
  }
});

module.exports = router;
