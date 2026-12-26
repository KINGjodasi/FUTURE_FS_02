import { useState } from 'react';

const empty = { service: 'Airport Transfer', pickup: 'Cape Town International Airport', destination: '', date: '', time: '', passengers: 1, luggage: 1, name: '', email: '', phone: '', specialRequests: '', website: '' };
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' });

export default function BookingForm({ service, setService, whatsapp }) {
  const [f, setF] = useState(empty);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  const input = (key, label, props = {}) => (
    <label>{label}
      <input value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} required {...props} />
    </label>
  );

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (step === 1) return setStep(2);
    setBusy(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          customer: { name: f.name, email: f.email, phone: f.phone },
          journey: { pickup: f.pickup, destination: f.destination, date: f.date, time: f.time },
          travellers: { passengers: Number(f.passengers), luggage: Number(f.luggage) },
          specialRequests: f.specialRequests,
          website: f.website,
        }),
      });
      if (res.status === 429) throw new Error('Too many requests. Please try again in 15 minutes.');
      if (!res.ok) throw new Error('We could not send your request. Check your details and try again.');
      setReference((await res.json()).reference);
    } catch (err) {
      setError(err instanceof TypeError ? 'No connection. Please try again.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    const msg = encodeURIComponent(`Hello, my booking reference is ${reference}.`);
    return (
      <div className="ticket" role="status">
        <h2>Request received</h2>
        <p className="ref">{reference}</p>
        <p>Keep this number. We will contact you with availability and a price. Your booking is confirmed once you accept.</p>
        {whatsapp && <a className="button" href={`https://wa.me/${whatsapp}?text=${msg}`}>Message us on WhatsApp</a>}
        <button className="link" onClick={() => { setF(empty); setStep(1); setReference(''); }}>Request another trip</button>
      </div>
    );
  }

  return (
    <form className="ticket" id="book" onSubmit={submit}>
      <h2>{step === 1 ? 'Where are we taking you?' : 'How do we reach you?'}</h2>
      <p className="hint">Step {step} of 2. Free to request, no payment now.</p>
      {step === 1 ? (
        <>
          <label>Service
            <select value={service} onChange={(e) => setService(e.target.value)}>
              {['Airport Transfer', 'Private Chauffeur', 'Sightseeing Tour', 'Custom Trip'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {input('pickup', 'Pickup', { maxLength: 200 })}
          {input('destination', 'Destination', { maxLength: 200, placeholder: 'Hotel, address or area' })}
          <div className="pair">{input('date', 'Date', { type: 'date', min: today })}{input('time', 'Time (Cape Town)', { type: 'time' })}</div>
          <div className="pair">{input('passengers', 'Passengers', { type: 'number', min: 1, max: 22 })}{input('luggage', 'Bags', { type: 'number', min: 0, max: 40 })}</div>
        </>
      ) : (
        <>
          {input('name', 'Full name', { maxLength: 100, autoComplete: 'name' })}
          {input('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {input('phone', 'Phone with country code', { type: 'tel', autoComplete: 'tel', pattern: '\\+?[0-9 \\(\\)\\-]{7,20}', placeholder: '+44 7700 900000' })}
          {input('specialRequests', 'Flight number or special requests (optional)', { required: false, maxLength: 1000 })}
          <input className="trap" tabIndex="-1" autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button" disabled={busy}>{step === 1 ? 'Continue' : busy ? 'Sending…' : 'Request booking'}</button>
      {step === 2 && <button type="button" className="link" onClick={() => setStep(1)}>Back to trip details</button>}
    </form>
  );
}
