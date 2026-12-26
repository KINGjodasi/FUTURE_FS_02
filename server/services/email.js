// Sends mail through Brevo's HTTPS API (works on hosts that block SMTP ports)
const clean = (s = '') => String(s).replace(/(https?:\/\/|www\.)\S*/gi, '').replace(/\s+/g, ' ').trim().slice(0, 80);

async function send(to, subject, textContent) {
  const { BREVO_API_KEY, MAIL_FROM } = process.env;
  if (!BREVO_API_KEY || !MAIL_FROM) return console.log('Email skipped: not configured');
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ sender: { name: 'Cape Elite Transfers', email: MAIL_FROM }, to: [{ email: to }], subject, textContent }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

export async function sendBookingEmails(lead) {
  const { customer, journey, travellers, service, reference } = lead;
  const trip = `Service: ${service}
From: ${clean(journey.pickup)}
To: ${clean(journey.destination)}
When: ${journey.date} at ${journey.time} (Cape Town time)
Passengers: ${travellers.passengers}, bags: ${travellers.luggage}`;
  const phone = process.env.BUSINESS_PHONE;
  const jobs = [
    send(customer.email, `We have your booking request ${reference}`,
      `Hello,\n\nThank you for your booking request. Your reference is ${reference}.\n\n${trip}\n\nThis is not yet a confirmed booking. We will contact you with availability and a price.${phone ? `\n\nQuestions? Call or WhatsApp ${phone} and quote ${reference}.` : ''}\n\nCape Elite Transfers`),
  ];
  if (process.env.OWNER_EMAIL) {
    jobs.push(send(process.env.OWNER_EMAIL, `New lead ${reference}: ${service}`,
      `${clean(customer.name)}\n${customer.email}\n${customer.phone}\n\n${trip}\n\nReply quickly to win this booking.`));
  }
  for (const r of await Promise.allSettled(jobs)) {
    if (r.status === 'rejected') console.error('Email failed:', r.reason.message);
  }
}
