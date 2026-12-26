import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { sendBookingEmails } from '../services/email.js';
import Lead from '../models/Lead.js';

const router = Router();

// Slows down spam: 10 submissions per 15 minutes from one address
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });

router.post('/', limiter, async (req, res) => {
  // Pick fields by name so the public cannot set status, notes or source
  // Hidden field that people never see; bots fill it in
  if (req.body?.website) return res.status(400).json({ error: 'Rejected' });
  const { customer, service, journey, travellers, specialRequests } = req.body ?? {};
  const lead = await Lead.create({ customer, service, journey, travellers, specialRequests });
  res.status(201).json({ message: 'Booking request received', id: lead.id, reference: lead.reference });
  // Sent after replying: a mail problem must never lose or delay a booking
  sendBookingEmails(lead).catch((e) => console.error('Email failed:', e.message));
});

export default router;
