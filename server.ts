import express from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { initDb, state, generateMockLog } from './src/server/db.js';
import { generateIncidentRAGExplanation } from './src/server/geminiRAG.js';
import { LogEntry, AnomalyIncident, EngineerFeedback } from './src/types.js';

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'enterprise_log_anomaly_secret_key_2026';

async function startServer() {
  await initDb();

  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Helper Auth Middleware
  const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (req as any).user = decoded;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };

  // --- API ENDPOINTS ---

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;

    if (!email) {
      return res.status(422).json({ error: 'Email is required' });
    }

    let user = state.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!user) {
      user = {
        id: 'usr-' + Math.random().toString(36).substr(2, 6),
        name: email.split('@')[0].replace('.', ' '),
        email: email.trim().toLowerCase(),
        role: role || 'SRE Lead',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      };
      state.users.push(user);
    }

    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user, message: 'Authentication successful' });
  });

  // Auth: Register (Create Account)
  app.post('/api/auth/register', (req, res) => {
    const { fullName, email, password, username, organization, role, acceptTerms } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(422).json({ error: 'Please enter a valid email address.' });
    }

    if (!password || password.length < 6) {
      return res.status(422).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existingUser = state.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email address already exists. Please sign in instead.' });
    }

    const newUser = {
      id: 'usr-' + Math.random().toString(36).substr(2, 6),
      name: fullName || username || email.split('@')[0],
      email: email.trim().toLowerCase(),
      role: role || 'SRE Lead',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    };

    state.users.push(newUser);

    const token = jwt.sign(
      { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: newUser,
      message: 'Account created successfully. Welcome to Enterprise Telemetry!',
    });
  });

  // Auth: Me
  app.get('/api/auth/me', authenticateToken, (req, res) => {
    res.json({ user: (req as any).user });
  });

  // Dashboard Stats
  app.get('/api/dashboard/stats', (_req, res) => {
    const activeIncidents = state.incidents.filter(i => i.status === 'ACTIVE' || i.status === 'INVESTIGATING');
    const p1Count = state.incidents.filter(i => i.severity === 'P1-CRITICAL').length;
    const p2Count = state.incidents.filter(i => i.severity === 'P2-HIGH').length;
    const p3Count = state.incidents.filter(i => i.severity === 'P3-MEDIUM').length;
    const p4Count = state.incidents.filter(i => i.severity === 'P4-LOW').length;

    res.json({
      metrics: {
        ...state.systemMetrics,
        activeIncidentsCount: activeIncidents.length,
      },
      severityDistribution: [
        { name: 'P1 Critical', value: p1Count, color: '#ef4444' },
        { name: 'P2 High', value: p2Count, color: '#f97316' },
        { name: 'P3 Medium', value: p3Count, color: '#eab308' },
        { name: 'P4 Low', value: p4Count, color: '#3b82f6' },
      ],
      timeSeriesData: [
        { time: '00:00', totalLogs: 12000, anomalies: 12 },
        { time: '04:00', totalLogs: 18000, anomalies: 8 },
        { time: '08:00', totalLogs: 35000, anomalies: 42 },
        { time: '12:00', totalLogs: 52000, anomalies: 89 },
        { time: '16:00', totalLogs: 48000, anomalies: 34 },
        { time: '20:00', totalLogs: 29000, anomalies: 19 },
      ],
    });
  });

  // Logs: List & Query
  app.get('/api/logs', (req, res) => {
    const { service, level, search, anomaliesOnly, limit } = req.query;
    let filtered = [...state.logs];

    if (service && service !== 'ALL') {
      filtered = filtered.filter(l => l.service.toLowerCase() === (service as string).toLowerCase());
    }

    if (level && level !== 'ALL') {
      filtered = filtered.filter(l => l.level === level);
    }

    if (anomaliesOnly === 'true') {
      filtered = filtered.filter(l => l.isAnomaly || l.anomalyScore >= state.thresholds.isolationForestThreshold);
    }

    if (search) {
      const q = (search as string).toLowerCase();
      filtered = filtered.filter(l => 
        l.message.toLowerCase().includes(q) || 
        l.service.toLowerCase().includes(q) ||
        (l.traceId && l.traceId.toLowerCase().includes(q))
      );
    }

    const maxLimit = limit ? parseInt(limit as string, 10) : 100;
    res.json({
      total: filtered.length,
      logs: filtered.slice(0, maxLimit),
    });
  });

  // Logs: SSE Streaming endpoint
  app.get('/api/logs/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const interval = setInterval(() => {
      const log = generateMockLog();
      res.write(`data: ${JSON.stringify(log)}\n\n`);
    }, 1500);

    req.on('close', () => {
      clearInterval(interval);
    });
  });

  // Logs: Upload raw log file & parse via Drain3 + Anomaly Scorer
  app.post('/api/logs/upload', (req, res) => {
    const { fileContent, fileName } = req.body;
    if (!fileContent) {
      return res.status(400).json({ error: 'No file content provided' });
    }

    const lines = fileContent.split('\n').filter((l: string) => l.trim().length > 0);
    const parsedLogs: LogEntry[] = [];
    let detectedAnomaliesCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isError = /error|fatal|critical|fail|exception|timeout|refused|oomkilled/i.test(line);
      const isWarn = /warn|alert|retrying|deprecated/i.test(line);
      
      const level: LogEntry['level'] = isError ? 'ERROR' : isWarn ? 'WARN' : 'INFO';
      const anomalyScore = isError ? 0.88 + Math.random() * 0.1 : isWarn ? 0.4 + Math.random() * 0.3 : 0.05 + Math.random() * 0.15;
      const isAnomaly = anomalyScore >= state.thresholds.isolationForestThreshold;

      if (isAnomaly) detectedAnomaliesCount++;

      // Drain3 template miner simulation
      const templatePattern = line
        .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '<IP>')
        .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<UUID>')
        .replace(/\b\d+\b/g, '<INT>');

      const parsedLog: LogEntry = {
        id: 'upload-log-' + i + '-' + Math.random().toString(36).substr(2, 5),
        timestamp: new Date(Date.now() - (lines.length - i) * 1000).toISOString(),
        level,
        service: fileName ? fileName.replace(/\.[^/.]+$/, "") : 'uploaded-service',
        message: line,
        host: 'cluster-upload-node',
        templateId: 'TMPL-UPL-' + (i % 20),
        templatePattern,
        anomalyScore: parseFloat(anomalyScore.toFixed(2)),
        isAnomaly,
      };

      parsedLogs.push(parsedLog);
      state.logs.unshift(parsedLog);
    }

    // If severe anomalies are found, auto-generate a new Incident for deep explainer analysis!
    let newIncident: AnomalyIncident | null = null;
    if (detectedAnomaliesCount > 0) {
      const topAnomalyLogs = parsedLogs.filter(l => l.isAnomaly);
      newIncident = {
        id: 'INC-UPL-' + Math.floor(1000 + Math.random() * 9000),
        title: `Uploaded Log Anomaly: ${detectedAnomaliesCount} Anomalies detected in ${fileName || 'Log File'}`,
        severity: detectedAnomaliesCount > 5 ? 'P1-CRITICAL' : 'P2-HIGH',
        status: 'ACTIVE',
        timestamp: new Date().toISOString(),
        primaryService: fileName ? fileName.replace(/\.[^/.]+$/, "") : 'uploaded-service',
        anomalyScore: 0.92,
        anomalyType: 'Log Pattern Anomaly & Template Drift',
        summary: `Drain3 template mining identified ${detectedAnomaliesCount} anomalous logs with high Isolation Forest anomaly score.`,
        traceId: 'tr-upl-' + Math.random().toString(36).substr(2, 8),
        sampleLogs: topAnomalyLogs.slice(0, 5),
        nodes: [
          { id: 'u1', label: fileName || 'uploaded-service', type: 'microservice', status: 'root_cause', metrics: { latencyMs: 2400, errorRate: 68.0 } },
          { id: 'u2', label: 'upstream-api-gateway', type: 'api_gateway', status: 'warning', metrics: { latencyMs: 2100, errorRate: 25.0 } },
        ],
        edges: [
          { id: 'ue1', source: 'u2', target: 'u1', label: 'HTTP Stream', latencyMs: 2100, status: 'degraded' }
        ],
        ragMatches: [state.ragKnowledge[0]],
      };
      state.incidents.unshift(newIncident);
    }

    res.json({
      totalParsed: parsedLogs.length,
      anomaliesFound: detectedAnomaliesCount,
      createdIncident: newIncident,
      logs: parsedLogs.slice(0, 50),
    });
  });

  // Incidents: List
  app.get('/api/incidents', (req, res) => {
    const { status, severity, service } = req.query;
    let list = [...state.incidents];

    if (status && status !== 'ALL') {
      list = list.filter(i => i.status === status);
    }

    if (severity && severity !== 'ALL') {
      list = list.filter(i => i.severity === severity);
    }

    if (service && service !== 'ALL') {
      list = list.filter(i => i.primaryService.toLowerCase() === (service as string).toLowerCase());
    }

    res.json({ incidents: list });
  });

  // Incidents: Get by ID
  app.get('/api/incidents/:id', (req, res) => {
    const incident = state.incidents.find(i => i.id === req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json({ incident });
  });

  // Incidents: Generate AI RAG Explanation (Gemini integration)
  app.post('/api/incidents/:id/explain', async (req, res) => {
    const incident = state.incidents.find(i => i.id === req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    try {
      const explanation = await generateIncidentRAGExplanation(incident, state.ragKnowledge);
      incident.explanation = explanation;
      res.json({ incidentId: incident.id, explanation });
    } catch (err) {
      console.error('Error generating AI explanation:', err);
      res.status(500).json({ error: 'Failed to generate RAG explanation' });
    }
  });

  // Incidents: Feedback
  app.post('/api/incidents/:id/feedback', authenticateToken, (req, res) => {
    const incident = state.incidents.find(i => i.id === req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const { rating, correctedRootCause, comments } = req.body;
    const user = (req as any).user || { id: 'usr-guest', name: 'Anonymous Engineer', role: 'SRE Lead' };

    const feedbackItem: EngineerFeedback = {
      id: 'fb-' + Math.random().toString(36).substr(2, 6),
      incidentId: incident.id,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      rating,
      correctedRootCause,
      comments,
      timestamp: new Date().toISOString(),
    };

    if (!incident.feedback) {
      incident.feedback = [];
    }
    incident.feedback.unshift(feedbackItem);
    state.feedbackList.unshift(feedbackItem);

    // Adjust global accuracy score based on feedback
    if (rating === 'correct') {
      state.systemMetrics.detectionAccuracy = Math.min(99.9, parseFloat((state.systemMetrics.detectionAccuracy + 0.1).toFixed(1)));
    }

    res.json({ success: true, feedback: feedbackItem });
  });

  // Knowledge Base RAG Search
  app.get('/api/historical', (req, res) => {
    const { q } = req.query;
    if (!q) {
      return res.json({ matches: state.ragKnowledge });
    }

    const queryStr = (q as string).toLowerCase();
    const matches = state.ragKnowledge
      .map(k => {
        const score = k.title.toLowerCase().includes(queryStr) || k.tags.some(t => t.includes(queryStr)) ? 0.92 : 0.65;
        return { ...k, similarityScore: score };
      })
      .sort((a, b) => b.similarityScore - a.similarityScore);

    res.json({ matches });
  });

  // Admin & Threshold Config
  app.get('/api/admin/metrics', (_req, res) => {
    res.json({
      thresholds: state.thresholds,
      systemMetrics: state.systemMetrics,
      totalFeedbackCount: state.feedbackList.length,
    });
  });

  app.patch('/api/admin/thresholds', (req, res) => {
    state.thresholds = {
      ...state.thresholds,
      ...req.body,
    };
    res.json({ success: true, thresholds: state.thresholds });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Log File Anomaly Explainer platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
