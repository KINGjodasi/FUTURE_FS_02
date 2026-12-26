import { useEffect, useState } from 'react';

async function api(url, method = 'GET', body) {
  const res = await fetch('/api' + url, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Server not reachable'), { status: res.status });
  return data;
}
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' });
const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
const wa = (l) => `https://wa.me/${l.customer.phone.replace(/\D/g, '').replace(/^0/, '27')}?text=${encodeURIComponent(`Hello ${l.customer.name}, this is Cape Elite Transfers about your booking ${l.reference ?? ''}.`)}`;

export default function Admin() {
  const [logged, setLogged] = useState(null);
  const [data, setData] = useState({ leads: [], stats: {} });
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const fail = (e) => (e.status === 401 ? setLogged(false) : setError(e.message));
  const load = () => api(`/admin/leads?${new URLSearchParams({ q, status })}`).then((d) => { setData(d); setError(''); }).catch(fail);
  const run = (promise) => promise.then(load).catch(fail);

  useEffect(() => { api('/auth/me').then(() => setLogged(true)).catch(() => setLogged(false)); }, []);
  useEffect(() => {
    if (!logged) return;
    load();
    const timer = setInterval(load, 30000); // new bookings appear on their own
    return () => clearInterval(timer);
  }, [logged, q, status]);

  if (logged === null) return null;
  if (!logged) return (
    <form className="ticket login" onSubmit={(e) => api('/auth/login', 'POST', values(e)).then(() => { setError(''); setLogged(true); }).catch((x) => setError(x.message))}>
      <h2>Owner login</h2>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button">Log in</button>
    </form>
  );

  function addLead(e) {
    const v = values(e);
    const form = e.target;
    api('/admin/leads', 'POST', {
      source: v.source, service: v.service,
      customer: { name: v.name, phone: v.phone, email: v.email || undefined },
      journey: { pickup: v.pickup, destination: v.destination, date: v.date, time: v.time },
      travellers: { passengers: Number(v.passengers) },
    }).then(() => { form.reset(); form.closest('details').open = false; load(); }).catch(fail);
  }

  return (
    <>
      <header><strong>Bookings dashboard</strong><button className="link" onClick={() => api('/auth/logout', 'POST').then(() => setLogged(false))}>Log out</button></header>
      <main className="admin">
        <p className="stats">
          <span><b>{data.stats.total}</b>Leads</span><span><b>{data.stats.new}</b>New</span><span><b>{data.stats.converted}</b>Converted</span>
          <span><b>{data.stats.total ? Math.round((100 * data.stats.converted) / data.stats.total) : 0}%</b>Conversion</span>
        </p>
        <div className="pair">
          <input aria-label="Search" placeholder="Search name, email, phone or number" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Status filter" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option><option>new</option><option>contacted</option><option>converted</option>
          </select>
        </div>
        <details className="card">
          <summary>Add lead</summary>
          <form className="ticket" onSubmit={addLead}>
            <label>Source<select name="source"><option>whatsapp</option><option>phone</option><option>referral</option></select></label>
            <label>Service<select name="service"><option>Airport Transfer</option><option>Private Chauffeur</option><option>Sightseeing Tour</option><option>Custom Trip</option></select></label>
            {[['name', 'Name'], ['phone', 'Phone'], ['email', 'Email (optional)', 'email'], ['pickup', 'Pickup'], ['destination', 'Destination'], ['date', 'Date', 'date'], ['time', 'Time', 'time'], ['passengers', 'Passengers', 'number']].map(([name, label, type = 'text']) => (
              <label key={name}>{label}<input name={name} type={type} required={name !== 'email'} min={type === 'number' ? 1 : type === 'date' ? today() : undefined} /></label>
            ))}
            <button className="button">Save lead</button>
          </form>
        </details>
        {error && <p className="error" role="alert">{error}</p>}
        {data.leads.length === 0 && <p>No leads to show.</p>}
        {data.leads.map((l) => (
          <details className="card" key={l._id}>
            <summary>
              <b>{l.customer.name}</b> <span className={`tag ${l.status}`}>{l.status}</span>
              {l.status !== 'converted' && l.followUpAt && l.followUpAt.slice(0, 10) <= today() && <span className="tag due">follow up</span>}
              <small>{l.customer.email || l.customer.phone}, from {l.source}, {new Date(l.createdAt).toLocaleDateString('en-ZA')}</small>
            </summary>
            <p>{l.reference} {l.service} for {l.travellers.passengers}, {l.travellers.luggage} bags<br />{l.journey.pickup} to {l.journey.destination}<br />{l.journey.date} at {l.journey.time}{l.specialRequests && <><br />{l.specialRequests}</>}</p>
            <p><a href={wa(l)} target="_blank" rel="noreferrer">WhatsApp</a>, <a href={`tel:${l.customer.phone}`}>call {l.customer.phone}</a>{l.customer.email && <>, <a href={`mailto:${l.customer.email}`}>email</a></>}</p>
            <div className="pair">
              <label>Status<select value={l.status} onChange={(e) => run(api(`/admin/leads/${l._id}`, 'PATCH', { status: e.target.value }))}><option>new</option><option>contacted</option><option>converted</option></select></label>
              <label>Follow up on<input type="date" value={l.followUpAt?.slice(0, 10) ?? ''} onChange={(e) => run(api(`/admin/leads/${l._id}`, 'PATCH', { followUpAt: e.target.value }))} /></label>
            </div>
            <ul>{l.notes.map((n) => <li key={n._id}>{n.text} <small>{new Date(n.createdAt).toLocaleString('en-ZA')}</small></li>)}</ul>
            <form onSubmit={(e) => { const v = values(e); e.target.reset(); run(api(`/admin/leads/${l._id}/notes`, 'POST', v)); }}>
              <label>Add a note<input name="text" required maxLength="1000" /></label>
            </form>
            <button className="link" onClick={(e) => { if (e.target.dataset.sure) run(api(`/admin/leads/${l._id}`, 'DELETE')); else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to delete for good'; } }}>Delete lead</button>
          </details>
        ))}
      </main>
    </>
  );
}
