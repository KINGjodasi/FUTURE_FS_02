const date = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

const res = await fetch(`http://localhost:${process.env.PORT || 5000}/api/leads`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer: { name: 'John Smith', email: 'john@example.com', phone: '+44 7000 000000' },
    service: 'Airport Transfer',
    journey: { pickup: 'Cape Town International Airport', destination: 'V&A Waterfront', date, time: '10:30' },
    travellers: { passengers: 2, luggage: 3 },
    specialRequests: 'Child seat required',
  }),
});

console.log(res.status, await res.json());
