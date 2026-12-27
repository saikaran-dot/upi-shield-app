const express = require('express');
const { authenticate, requireRole, sanitizeUser } = require('../middleware/auth');
const datastore = require('../services/datastore');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

// GET /api/admin/overview
router.get('/overview', async (_req, res) => {
  try {
    const [users, reports, alerts, totalAnalyses] = await Promise.all([
      datastore.listUsers(),
      datastore.getAllFraudReports(),
      datastore.listAlerts(),
      datastore.countAllAnalysisLogs(),
    ]);

    return res.json({
      stats: {
        totalUsers: users.length,
        totalReports: reports.length,
        totalAlerts: alerts.length,
        totalAnalyses,
      },
      users: users.map(sanitizeUser),
      reports,
      alerts,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load admin overview.' });
  }
});

// PUT /api/admin/reports/:id
router.put('/reports/:id', async (req, res) => {
  try {
    const { status, adminNotes } = req.body || {};
    const validStatuses = ['Documented', 'Under Review (Internal)', 'Action Guidance Provided', 'Closed'];
    const patch = {};
    if (status && validStatuses.includes(status)) patch.status = status;
    if (typeof adminNotes === 'string') patch.adminNotes = adminNotes.slice(0, 1000);
    const updated = await datastore.updateFraudReport(req.params.id, patch);
    if (!updated) return res.status(404).json({ error: 'Report not found.' });
    return res.json({ message: 'Report status updated.', report: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to update report.' });
  }
});

module.exports = router;
