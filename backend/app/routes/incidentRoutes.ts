import { Router } from 'express';
import { state } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { generateIncidentRAGExplanation } from '../rag/geminiRAG.js';
import { EngineerFeedback } from '../models/index.js';

const router = Router();

// Incidents: List
router.get('/', (req, res) => {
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
router.get('/:id', (req, res) => {
  const incident = state.incidents.find(i => i.id === req.params.id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  res.json({ incident });
});

// Incidents: Generate AI RAG Explanation (Gemini integration)
router.post('/:id/explain', async (req, res) => {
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
router.post('/:id/feedback', authenticateToken, (req, res) => {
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

export default router;
