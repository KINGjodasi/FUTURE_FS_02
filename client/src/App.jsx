import { useState } from 'react';
import BookingForm from './BookingForm.jsx';

const whatsapp = import.meta.env.VITE_WHATSAPP;
const services = [
  ['Airport Transfer', 'airport.jpg', 'Met at Cape Town International and driven to your door.'],
  ['Private Chauffeur', 'chauffeur.jpg', 'A car and driver for meetings, dinners or a full day.'],
  ['Sightseeing Tour', 'tour.jpg', 'The Peninsula or the Winelands at your own pace.'],
];

export default function App() {
  const [service, setService] = useState('Airport Transfer');
  const choose = (s) => { setService(s); document.getElementById('book')?.scrollIntoView(); };

  return (
    <>
      <header><strong>Cape Elite Transfers</strong><a href="#book">Book a ride</a></header>
      <main>
        <section className="hero">
          <div>
            <h1>Your driver in Cape Town, arranged before you land</h1>
            <p>Airport transfers, private chauffeur and day tours. Tell us your trip and we reply with availability and a price.</p>
          </div>
          <BookingForm service={service} setService={setService} whatsapp={whatsapp} />
        </section>
        <section className="services">
          {services.map(([name, photo, text]) => (
            <article key={name}>
              <div className="photo" style={{ backgroundImage: `url(/photos/${photo})` }} />
              <h3>{name}</h3>
              <p>{text}</p>
              <button className="link" onClick={() => choose(name)}>Book this service</button>
            </article>
          ))}
        </section>
        <section className="how">
          <h2>How booking works</h2>
          <ol><li>Send your trip details.</li><li>We reply with availability and a price.</li><li>Accept, and your ride is confirmed.</li></ol>
        </section>
      </main>
      <footer>Cape Elite Transfers is a demonstration business.</footer>
      {whatsapp && <a className="whatsapp" href={`https://wa.me/${whatsapp}`}>WhatsApp us</a>}
    </>
  );
}
