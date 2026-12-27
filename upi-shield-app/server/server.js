require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { connectDB, isMongoConnected } = require('./config/db');
const datastore = require('./services/datastore');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const detectRoutes = require('./routes/detect');
const simulationRoutes = require('./routes/simulations');
const quizRoutes = require('./routes/quiz');
const learningRoutes = require('./routes/learning');
const reportRoutes = require('./routes/reports');
const alertRoutes = require('./routes/alerts');
const chatbotRoutes = require('./routes/chatbot');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers & CORS
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'UPI SHIELD API',
    database: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/detect', detectRoutes);
app.use('/api/simulations', simulationRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/admin', adminRoutes);

// Serve built frontend if present in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'API route not found' });
  const indexHtml = path.join(clientDist, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      res.json({
        service: 'UPI SHIELD API Server',
        status: 'running',
        hint: 'Run the Vite frontend dev server on http://localhost:5173 or build client/dist.',
      });
    }
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  await connectDB();
  await datastore.seedIfNeeded();
  app.listen(PORT, () => {
    console.log(`\n🛡️  UPI SHIELD API running on http://localhost:${PORT}`);
    console.log(`   Storage mode: ${isMongoConnected() ? 'MongoDB (Mongoose)' : 'Local persisted JSON store'}`);
    console.log(`   Seeded accounts:`);
    console.log(`     Admin: ${process.env.ADMIN_EMAIL || 'admin@upishield.local'} / ${process.env.ADMIN_PASSWORD || 'Admin@Shield2026!'}`);
    console.log(`     Demo User: demo@upishield.local / User@Shield2026!\n`);
  });
}

start();
