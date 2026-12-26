import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';

const text = (max, required = true) => ({ type: String, trim: true, maxlength: max, required });

// Today's date in Cape Town as YYYY-MM-DD
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' });

const leadSchema = new mongoose.Schema(
  {
    // Booking number the customer quotes when contacting the business
    reference: {
      type: String,
      unique: true,
      sparse: true,
      default: () => 'CET-' + randomBytes(3).toString('hex').toUpperCase(),
    },
    customer: {
      name: text(100),
      email: { ...text(200, function () { return this.source === 'website'; }), lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
      phone: { ...text(20), match: [/^\+?[0-9 ()-]{7,20}$/, 'Invalid phone number'] },
    },
    service: {
      type: String,
      required: true,
      enum: ['Airport Transfer', 'Private Chauffeur', 'Sightseeing Tour', 'Custom Trip'],
    },
    journey: {
      pickup: text(200),
      destination: text(200),
      date: {
        type: String,
        required: true,
        match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
        validate: {
          validator: function (value) {
            // Only new leads: old leads must stay editable after the trip date
            return this.isNew === false || value >= today();
          },
          message: 'Travel date cannot be in the past',
        },
      },
      time: { type: String, required: true, match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'] },
    },
    travellers: {
      passengers: { type: Number, required: true, min: 1, max: 22 },
      luggage: { type: Number, default: 0, min: 0, max: 40 },
    },
    specialRequests: text(1000, false),
    source: { type: String, enum: ['website', 'whatsapp', 'phone', 'referral'], default: 'website' },
    status: { type: String, enum: ['new', 'contacted', 'converted'], default: 'new' },
    notes: [{ text: text(1000), createdAt: { type: Date, default: Date.now } }],
    followUpAt: { type: Date, default: null },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

export default mongoose.model('Lead', leadSchema);
