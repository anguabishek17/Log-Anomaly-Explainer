import express from 'express';
import cors from 'cors';
import { initDb } from './database/db.js';

import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import logRoutes from './routes/logRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

async function startServer() {
  await initDb();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // --- API ENDPOINTS ---

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mount Routers
  app.use('/api/auth', authRoutes);
  app.use('/api/incidents', incidentRoutes);
  app.use('/api/logs', logRoutes);
  app.use('/api', knowledgeRoutes); // /api/historical is inside knowledgeRoutes
  app.use('/api/admin', adminRoutes); // /api/admin/metrics and /api/admin/thresholds
  app.use('/api/dashboard', adminRoutes); // /api/dashboard/stats is inside adminRoutes

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Log File Anomaly Explainer backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
