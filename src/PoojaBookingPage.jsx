import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function PoojaBookingPage({ notify, templeId: propTempleId }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const navigate = useNavigate();
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const templeId = Number(propTempleId || params.get('templeId') || 1);

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [participantCount, setParticipantCount] = useState(1);
  const [participants, setParticipants] = useState([{ fullName: '', gotram: '', nakshatram: '', rashi: '', isPrimary: true }]);
  const [sankalpamNote, setSankalpamNote] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [quote, setQuote] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/temples/${templeId}/pooja-services`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setServices(Array.isArray(data) ? data : []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, [templeId]);

  useEffect(() => {
    if (!selectedService) return;
    setParticipantCount(Math.max(1, selectedService.minParticipants || 1));
    fetch(`${API_BASE}/temples/${templeId}/pooja-services/${selectedService.id}/availability`)
      .then((r) => (r.ok ? r.json() : { dates: [] }))
      .then((res) => {
        const list = res?.dates || [];
        setDates(list);
        if (list.length > 0) setSelectedDate(list[0].date);
      })
      .catch(() => setDates([]));
  }, [templeId, selectedService]);

  useEffect(() => {
    if (!selectedService || !selectedDate) return;
    fetch(`${API_BASE}/temples/${templeId}/pooja-services/${selectedService.id}/slots?date=${encodeURIComponent(selectedDate)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setSlots(Array.isArray(list) ? list : []))
      .catch(() => setSlots([]));
  }, [templeId, selectedService, selectedDate]);

  useEffect(() => {
    setParticipants((prev) => {
      const next = [...prev];
      while (next.length < participantCount) {
        next.push({ fullName: '', gotram: '', nakshatram: '', rashi: '', isPrimary: false });
      }
      return next.slice(0, participantCount);
    });
  }, [participantCount]);

  const handleQuote = async () => {
    if (!selectedService || !selectedSlot) return;
    try {
      const res = await websiteAuthorizedFetch(`${API_BASE}/bookings/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templeId,
          serviceId: selectedService.id,
          slotId: selectedSlot.id,
          participantCount,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Unable to fetch quote');
      setQuote(json);
    } catch (e) {
      notify?.(e?.message || 'Please login to calculate booking quote', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!termsAccepted) {
      notify?.('Please accept booking terms first', 'error');
      return;
    }
    try {
      const res = await websiteAuthorizedFetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templeId,
          serviceId: selectedService.id,
          slotId: selectedSlot.id,
          participantCount,
          idempotencyKey: `web-${selectedService.id}-${selectedSlot.id}-${Date.now()}`,
          participants,
          sankalpamNote: sankalpamNote || undefined,
          termsAccepted: true,
          expectedTotalAmountInr: quote?.totalAmountInr,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Booking submission failed');
      setCreatedBooking(json);
      notify?.(`Booking ${json.bookingReference} submitted (${json.status})`, 'success');
    } catch (err) {
      notify?.(err?.message || 'Booking submission failed', 'error');
    }
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <span className="tag">ADVANCE POOJA BOOKING</span>
          <h2>{tr('bookPoojaTitle')}</h2>
        </div>
        <Link to="/my-bookings" className="btn outline">
          My Pooja Bookings
        </Link>
      </div>

      {createdBooking ? (
        <div className="rich-card" style={{ padding: 24 }}>
          <h3>Booking Request Submitted</h3>
          <p><strong>Reference:</strong> {createdBooking.bookingReference}</p>
          <p><strong>Status:</strong> {createdBooking.status}</p>
          <p><strong>Payment State:</strong> {createdBooking.paymentStatus} (₹{Number(createdBooking.totalAmountInr).toFixed(2)})</p>
          <p style={{ color: '#8A5600', fontSize: 13 }}>
            Payment evidence upload &amp; verification are scheduled for Milestone M5.
          </p>
          <button className="btn primary" onClick={() => navigate('/my-bookings')}>
            Go to My Bookings
          </button>
        </div>
      ) : loading ? (
        <p>Loading published pooja services...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 20 }}>
          <div className="rich-card" style={{ padding: 18 }}>
            <h3>Select a Pooja Service</h3>
            {services.length === 0 ? (
              <p>No published pooja services available for Temple #{templeId}.</p>
            ) : (
              services.map((s) => (
                <div
                  key={s.id}
                  onClick={() => {
                    setSelectedService(s);
                    setSelectedSlot(null);
                    setQuote(null);
                  }}
                  style={{
                    padding: 12,
                    marginBottom: 10,
                    borderRadius: 10,
                    cursor: 'pointer',
                    border: selectedService?.id === s.id ? '2px solid #c88a2e' : '1px solid #e5d7b8',
                    background: selectedService?.id === s.id ? '#fff8e6' : '#fff',
                  }}
                >
                  <strong>{s.name}</strong>
                  <div style={{ fontSize: 13, color: '#4B5B54' }}>
                    {s.pricingModel === 'FREE' ? 'FREE' : `₹${Number(s.basePriceInr).toFixed(2)} (${s.pricingModel})`} • {s.durationMinutes} mins
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="rich-card" style={{ padding: 18 }}>
            {!selectedService ? (
              <p>Choose a pooja service on the left to view available dates, slots, and pricing.</p>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3>{selectedService.name}</h3>
                <p style={{ fontSize: 13, color: '#4B5B54' }}>{selectedService.description || selectedService.shortDescription}</p>

                <label style={{ display: 'block', marginTop: 12, fontWeight: 600 }}>Available Dates</label>
                <select
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedSlot(null);
                    setQuote(null);
                  }}
                  style={{ width: '100%', padding: 8, marginTop: 4 }}
                >
                  {dates.map((d) => (
                    <option key={d.date} value={d.date}>
                      {d.date} ({d.availableSlotsCount} slots)
                    </option>
                  ))}
                </select>

                <label style={{ display: 'block', marginTop: 12, fontWeight: 600 }}>Time Slots</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {slots.map((slot) => (
                    <button
                      type="button"
                      key={slot.id}
                      disabled={!slot.isBookable}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setQuote(null);
                      }}
                      className={selectedSlot?.id === slot.id ? 'btn primary' : 'btn outline'}
                    >
                      {slot.startTime} - {slot.endTime} ({slot.remainingBookings} left)
                    </button>
                  ))}
                </div>

                <label style={{ display: 'block', marginTop: 12, fontWeight: 600 }}>
                  Participants ({selectedService.minParticipants}-{selectedService.maxParticipants})
                </label>
                <input
                  type="number"
                  min={selectedService.minParticipants}
                  max={selectedService.maxParticipants}
                  value={participantCount}
                  onChange={(e) => setParticipantCount(Number(e.target.value) || 1)}
                  style={{ width: 120, padding: 8, marginTop: 4 }}
                />

                {participants.map((p, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
                    <input
                      required
                      placeholder={`Devotee ${idx + 1} Name *`}
                      value={p.fullName}
                      onChange={(e) => {
                        const copy = [...participants];
                        copy[idx] = { ...copy[idx], fullName: e.target.value };
                        setParticipants(copy);
                      }}
                    />
                    <input
                      required={selectedService.requiresGotram}
                      placeholder={selectedService.requiresGotram ? 'Gotram *' : 'Gotram'}
                      value={p.gotram}
                      onChange={(e) => {
                        const copy = [...participants];
                        copy[idx] = { ...copy[idx], gotram: e.target.value };
                        setParticipants(copy);
                      }}
                    />
                    <input
                      required={selectedService.requiresNakshatram}
                      placeholder={selectedService.requiresNakshatram ? 'Nakshatram *' : 'Nakshatram'}
                      value={p.nakshatram}
                      onChange={(e) => {
                        const copy = [...participants];
                        copy[idx] = { ...copy[idx], nakshatram: e.target.value };
                        setParticipants(copy);
                      }}
                    />
                  </div>
                ))}

                <input
                  placeholder="Sankalpam note (optional)"
                  value={sankalpamNote}
                  onChange={(e) => setSankalpamNote(e.target.value)}
                  style={{ width: '100%', padding: 8, marginTop: 10 }}
                />

                <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
                  <button type="button" className="btn outline" onClick={handleQuote} disabled={!selectedSlot}>
                    Get Server Quote
                  </button>
                  {quote && (
                    <strong>
                      Total: ₹{Number(quote.totalAmountInr).toFixed(2)} ({quote.isFreeService ? 'Free' : 'Payment in M5'})
                    </strong>
                  )}
                </div>

                <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
                  <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
                  <span>I accept the temple pooja guidelines and cancellation policy.</span>
                </label>

                <button type="submit" className="btn primary" style={{ marginTop: 14 }} disabled={!selectedSlot}>
                  Submit Advance Booking Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
