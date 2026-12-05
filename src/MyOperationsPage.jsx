import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

function WebQrImage({ value }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(String(value), { width: 140, margin: 1 })
      .then((url) => { if (active) setSrc(url); })
      .catch(() => {});
    return () => { active = false; };
  }, [value]);
  if (!src) return null;
  return <img src={src} alt={`QR ${value}`} width={140} height={140} style={{ display: 'block', marginTop: 8, borderRadius: 8, border: '1px solid #e5d7b8' }} />;
}

export default function MyOperationsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [tab, setTab] = useState('products');
  const [reservations, setReservations] = useState([]);
  const [events, setEvents] = useState([]);
  const [passes, setPasses] = useState([]);
  const [visits, setVisits] = useState({ completedPoojaVisits: [], attendedEvents: [], collectedProducts: [] });
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = async () => {
    const [r, e, p, v, t] = await Promise.all([
      websiteAuthorizedFetch(`${API_BASE}/product-reservations/me`).then((x) => (x.ok ? x.json() : [])),
      websiteAuthorizedFetch(`${API_BASE}/event-registrations/me`).then((x) => (x.ok ? x.json() : [])),
      websiteAuthorizedFetch(`${API_BASE}/access-passes/me`).then((x) => (x.ok ? x.json() : [])),
      websiteAuthorizedFetch(`${API_BASE}/users/me/visit-history`).then((x) => (x.ok ? x.json() : {})),
      websiteAuthorizedFetch(`${API_BASE}/support-tickets/me`).then((x) => (x.ok ? x.json() : [])),
    ]);
    setReservations(Array.isArray(r) ? r : []);
    setEvents(Array.isArray(e) ? e : []);
    setPasses(Array.isArray(p) ? p : []);
    setVisits(v || { completedPoojaVisits: [], attendedEvents: [], collectedProducts: [] });
    setTickets(Array.isArray(t) ? t : []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    const res = await websiteAuthorizedFetch(`${API_BASE}/support-tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, message }),
    });
    if (res.ok) {
      setSubject('');
      setMessage('');
      notify?.('Support ticket submitted', 'success');
      loadAll();
    }
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DEVOTEE ACTIVITIES</span>
      <h2>Reservations, Events, QR Passes &amp; Support</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['products', 'events', 'passes', 'visits', 'support'].map((t) => (
          <button key={t} className={tab === t ? 'btn primary' : 'btn outline'} onClick={() => setTab(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === 'products' && reservations.map((r) => (
        <div key={r.id} className="rich-card" style={{ padding: 14, marginBottom: 10 }}>
          <strong>{r.reservationReference} — {r.product?.name}</strong>
          <p style={{ fontSize: 13 }}>Qty: {r.quantity} • Pickup: {r.pickupDate} • Status: {r.status}</p>
        </div>
      ))}

      {tab === 'events' && events.map((ev) => (
        <div key={ev.id} className="rich-card" style={{ padding: 14, marginBottom: 10 }}>
          <strong>{ev.registrationReference} — {ev.event?.title}</strong>
          <p style={{ fontSize: 13 }}>Participants: {ev.participantCount} • Status: {ev.status}</p>
        </div>
      ))}

      {tab === 'passes' && passes.map((p) => (
        <div key={p.id} className="rich-card" style={{ padding: 14, marginBottom: 10 }}>
          <strong>{p.passCode}</strong> — {p.resourceType} #{p.resourceId} ({p.status})
          <WebQrImage value={p.passCode} />
        </div>
      ))}

      {tab === 'visits' && (
        <div className="rich-card" style={{ padding: 16 }}>
          <p>Completed Pooja Visits: <strong>{visits.completedPoojaVisits?.length || 0}</strong></p>
          <p>Checked-In Events: <strong>{visits.attendedEvents?.length || 0}</strong></p>
          <p>Collected Prasadam/Products: <strong>{visits.collectedProducts?.length || 0}</strong></p>
        </div>
      )}

      {tab === 'support' && (
        <>
          <form onSubmit={handleCreateTicket} className="rich-card" style={{ padding: 16, marginBottom: 14 }}>
            <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
            <textarea required placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
            <button type="submit" className="btn primary">Submit Support Ticket</button>
          </form>
          {tickets.map((t) => (
            <div key={t.id} className="rich-card" style={{ padding: 14, marginBottom: 10 }}>
              <strong>{t.ticketNumber} — {t.subject}</strong> ({t.status})
            </div>
          ))}
        </>
      )}
    </section>
  );
}
