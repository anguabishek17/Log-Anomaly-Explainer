import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { initDb } from './database/db.js';

import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import logRoutes from './routes/logRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const PORT = 3000;

async function startServer() {
  await initDb();

  const app = express();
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

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    // If we're running locally, we might want to start Vite separately for a true separation, 
    // but preserving the original Vite middleware setup as requested "without changing functionality".
    // Note: process.cwd() is the root, so Vite can serve frontend.
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Note: distPath will need to be configured correctly in deployment.
    const distPath = path.join(process.cwd(), 'frontend', 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Log File Anomaly Explainer backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
