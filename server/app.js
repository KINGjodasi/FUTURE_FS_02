import express from 'express';
import leadRoutes from './routes/leads.js';

const app = express();
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/leads', leadRoutes);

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
