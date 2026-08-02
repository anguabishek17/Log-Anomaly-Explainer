import { Router } from 'express';
import { state } from '../database/db.js';

const router = Router();

// Knowledge Base RAG Search
router.get('/historical', (req, res) => {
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

export default router;
