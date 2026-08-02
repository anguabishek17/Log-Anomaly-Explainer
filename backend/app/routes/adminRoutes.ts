import { Router } from 'express';
import { state } from '../database/db.js';

const router = Router();

// Dashboard Stats
router.get('/stats', (req, res) => {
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

// Admin & Threshold Config
router.get('/metrics', (req, res) => {
  res.json({
    thresholds: state.thresholds,
    systemMetrics: state.systemMetrics,
    totalFeedbackCount: state.feedbackList.length,
  });
});

router.patch('/thresholds', (req, res) => {
  state.thresholds = {
    ...state.thresholds,
    ...req.body,
  };
  res.json({ success: true, thresholds: state.thresholds });
});

export default router;
