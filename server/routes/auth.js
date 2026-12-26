import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { requireAdmin } from '../middleware.js';

const router = Router();
const cookie = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' });

router.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), async (req, res) => {
  const { email, password } = req.body ?? {};
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH, JWT_SECRET } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || !JWT_SECRET) throw new Error('Admin not set up. Run: npm run admin');
  const ok = await bcrypt.compare(String(password ?? ''), ADMIN_PASSWORD_HASH);
  if (!ok || String(email).trim().toLowerCase() !== ADMIN_EMAIL) return res.status(401).json({ error: 'Wrong email or password' });
  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, { ...cookie(), maxAge: 8 * 3600 * 1000 }).json({ ok: true });
});
router.post('/logout', (req, res) => res.clearCookie('token', cookie()).json({ ok: true }));
router.get('/me', requireAdmin, (req, res) => res.json({ ok: true }));

export default router;
