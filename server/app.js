import express from 'express';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import leadRoutes from './routes/leads.js';

const app = express();
app.set('trust proxy', 1); // real visitor IPs behind the host's proxy
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/leads', leadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// In production this server also serves the built website
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (req, res, next) => res.sendFile('index.html', { root: dist }, (e) => e && next()));

// One place for all errors
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'ObjectParameterError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.status && err.status < 500) return res.status(err.status).json({ error: 'Bad request' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

export default app;
