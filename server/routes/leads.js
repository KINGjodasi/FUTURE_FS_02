import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import Lead from '../models/Lead.js';

const router = Router();

// Slows down spam: 10 submissions per 15 minutes from one address
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });

router.post('/', limiter, async (req, res) => {
  // Pick fields by name so the public cannot set status, notes or source
  const { customer, service, journey, travellers, specialRequests } = req.body ?? {};
  const lead = await Lead.create({ customer, service, journey, travellers, specialRequests });
  res.status(201).json({ message: 'Booking request received', id: lead.id });
});

export default router;
