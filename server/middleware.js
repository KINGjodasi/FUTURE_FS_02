import jwt from 'jsonwebtoken';

export function requireAdmin(req, res, next) {
  const token = /(?:^|;\s*)token=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  try {
    jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
}
