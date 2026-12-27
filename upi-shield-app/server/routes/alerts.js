const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const datastore = require('../services/datastore');

const router = express.Router();

// GET /api/alerts (publicly readable for awareness; supports search & category filter)
router.get('/', async (req, res) => {
  try {
    const q = String(req.query.q || '').toLowerCase().trim();
    const category = String(req.query.category || 'All');
    const all = await datastore.listAlerts();
    const categories = ['All', ...new Set(all.map((a) => a.category))];

    let filtered = all;
    if (category && category !== 'All') {
      filtered = filtered.filter((a) => a.category === category);
    }
    if (q) {
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          (a.details || '').toLowerCase().includes(q) ||
          (a.sourceName || '').toLowerCase().includes(q)
      );
    }

    return res.json({ alerts: filtered, categories });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load cybersecurity alerts.' });
  }
});

// POST /api/alerts (admin only)
router.post('/', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { title, category, severity, summary, details, sourceName, sourceUrl, publishedDate, tags } = req.body || {};
    if (!title || !category || !summary || !sourceName || !sourceUrl) {
      return res.status(400).json({ error: 'Title, category, summary, source name, and source URL are required.' });
    }
    const alert = await datastore.createAlert({
      title: String(title).trim(),
      category: String(category).trim(),
      severity: ['info', 'warning', 'critical'].includes(severity) ? severity : 'warning',
      summary: String(summary).trim(),
      details: String(details || '').trim(),
      sourceName: String(sourceName).trim(),
      sourceUrl: String(sourceUrl).trim(),
      publishedDate: publishedDate || new Date().toISOString().slice(0, 10),
      tags: Array.isArray(tags) ? tags : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean),
    });
    return res.status(201).json({ message: 'Alert published.', alert });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to publish alert.' });
  }
});

// DELETE /api/alerts/:id (admin only)
router.delete('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const deleted = await datastore.deleteAlert(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Alert not found.' });
    return res.json({ message: 'Alert deleted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to delete alert.' });
  }
});

module.exports = router;
