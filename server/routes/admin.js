import { Router } from 'express';
import Lead from '../models/Lead.js';
import { requireAdmin } from '../middleware.js';

const router = Router();
router.use(requireAdmin);

router.get('/leads', async (req, res) => {
  const { q, status } = req.query;
  const filter = {};
  if (['new', 'contacted', 'converted'].includes(status)) filter.status = status;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = ['reference', 'customer.name', 'customer.email', 'customer.phone'].map((k) => ({ [k]: rx }));
  }
  const [leads, total, fresh, converted] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).limit(200),
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'new' }),
    Lead.countDocuments({ status: 'converted' }),
  ]);
  res.json({ leads, stats: { total, new: fresh, converted } });
});

// Enquiries that arrived by WhatsApp, phone or referral
router.post('/leads', async (req, res) => {
  const { customer, service, journey, travellers, specialRequests, source } = req.body ?? {};
  const lead = await Lead.create({ customer, service, journey, travellers, specialRequests, source });
  res.status(201).json(lead);
});

async function change(req, res, apply) {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  apply(lead);
  await lead.save();
  res.json(lead);
}
router.patch('/leads/:id', (req, res) => change(req, res, (lead) => {
  const { status, followUpAt } = req.body ?? {};
  if (status !== undefined) lead.status = status;
  if (followUpAt !== undefined) lead.followUpAt = followUpAt || null;
}));
router.post('/leads/:id/notes', (req, res) => change(req, res, (lead) => lead.notes.push({ text: req.body?.text })));
router.delete('/leads/:id', async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
