import { Router } from 'express';
import { state, generateMockLog } from '../database/db.js';
import { LogEntry, AnomalyIncident } from '../models/index.js';

const router = Router();

// Logs: List & Query
router.get('/', (req, res) => {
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
router.get('/stream', (req, res) => {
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
router.post('/upload', (req, res) => {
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

export default router;
