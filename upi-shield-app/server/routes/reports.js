const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { authenticate } = require('../middleware/auth');
const datastore = require('../services/datastore');
const { generateIncidentReportPdf } = require('../services/pdfHelper');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
    const safeExt = ['.png', '.jpg', '.jpeg', '.pdf', '.webp'].includes(ext) ? ext : '.bin';
    cb(null, `evidence-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PNG, JPG, WEBP images or PDF files up to 5MB are allowed.'));
  },
});

// Simple guard to warn/block accidentally pasted UPI PINs/OTPs labeled explicitly
const SENSITIVE_FIELD_WARNING_RE = /\b(upi\s*pin|mpin|cvv|atm\s*pin|net\s*banking\s*password|otp\s*is)\s*[:=\-]?\s*\d{3,8}\b/i;

// POST /api/reports
router.post('/', authenticate, (req, res, next) => {
  upload.single('evidence')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const { category, incidentDate, approximateAmount, transactionRef, paymentApp, description } = req.body || {};
    if (!category || !incidentDate || !paymentApp || !description) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: 'Category, incident date, payment app, and description are required.' });
    }
    if (SENSITIVE_FIELD_WARNING_RE.test(String(description))) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        error: 'For your safety, please remove any UPI PIN, OTP, CVV, or banking password from the description before saving.',
      });
    }

    const referenceCode = `USH-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const report = await datastore.createFraudReport({
      referenceCode,
      userId: req.user.id,
      userEmail: req.user.email,
      category: String(category).slice(0, 100),
      incidentDate: String(incidentDate).slice(0, 30),
      approximateAmount: Math.max(0, Number(approximateAmount) || 0),
      transactionRef: String(transactionRef || '').trim().slice(0, 60),
      paymentApp: String(paymentApp).slice(0, 80),
      description: String(description).trim().slice(0, 4000),
      evidenceFilename: req.file ? req.file.filename : null,
      evidenceOriginalName: req.file ? req.file.originalname : null,
      status: 'Documented',
      adminNotes: '',
    });

    await datastore.addActivity(
      req.user.id,
      'report',
      `Documented Incident ${referenceCode}`,
      `${report.category} • ${report.paymentApp}`
    );

    return res.status(201).json({
      message: 'Incident summary documented inside UPI SHIELD. Remember: this does NOT automatically file an official police or cybercrime complaint. Please call 1930 and file at https://cybercrime.gov.in/.',
      report,
    });
  } catch (err) {
    console.error('Create report error:', err);
    return res.status(500).json({ error: 'Unable to save incident report.' });
  }
});

// GET /api/reports
router.get('/', authenticate, async (req, res) => {
  try {
    const reports = await datastore.getUserFraudReports(req.user.id);
    return res.json({ reports });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load reports.' });
  }
});

// GET /api/reports/:id/pdf
router.get('/:id/pdf', authenticate, async (req, res) => {
  try {
    const report = await datastore.getFraudReportById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found.' });
    if (report.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const owner = await datastore.findUserById(report.userId);
    const pdfBuffer = await generateIncidentReportPdf(report, owner || req.user);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="UPI-SHIELD-${report.referenceCode}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF error:', err);
    return res.status(500).json({ error: 'Unable to generate PDF summary.' });
  }
});

module.exports = router;
