import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { state } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'enterprise_log_anomaly_secret_key_2026';

// Auth: Login
router.post('/login', (req, res) => {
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
router.post('/register', (req, res) => {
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
router.get('/me', authenticateToken, (req, res) => {
  res.json({ user: (req as any).user });
});

export default router;
