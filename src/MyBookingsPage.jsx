import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function MyBookingsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await websiteAuthorizedFetch(`${API_BASE}/bookings/me`);
      const data = await res.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    const reason = window.prompt('Enter cancellation reason:');
    if (!reason) return;
    try {
      const res = await websiteAuthorizedFetch(`${API_BASE}/bookings/${id}/cancel-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Unable to cancel booking');
      notify?.('Booking cancelled', 'success');
      loadBookings();
    } catch (e) {
      notify?.(e?.message || 'Cancel failed', 'error');
    }
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DEVOTEE PORTAL</span>
      <h2>{tr('myBookingsTitle')}</h2>

      {loading ? (
        <p>Loading your pooja bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="rich-card" style={{ padding: 24 }}>
          <p>You have no pooja booking requests yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {bookings.map((b) => (
            <div key={b.id} className="rich-card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{b.bookingReference} — {b.serviceNameSnapshot}</strong>
                <span className="tag">{b.status}</span>
              </div>
              <p style={{ margin: '6px 0', fontSize: 13 }}>
                Temple: {b.temple?.name} • Date: {String(b.bookingDate).slice(0, 10)} ({b.slotTimeLabel})
              </p>
              <p style={{ margin: '6px 0', fontSize: 13 }}>
                Total: ₹{Number(b.totalAmountInr).toFixed(2)} • Payment State: {b.paymentStatus}
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  className="btn outline"
                  onClick={async () => {
                    const res = await websiteAuthorizedFetch(`${API_BASE}/bookings/${b.id}`);
                    if (res.ok) setSelected(await res.json());
                  }}
                >
                  View Timeline &amp; Details
                </button>
                {!b.isFreeService && (
                  <a className="btn primary" href={`/booking-payment?bookingId=${b.id}`}>
                    Payment / Receipt
                  </a>
                )}
                {['SLOT_HELD', 'REQUEST_SUBMITTED', 'AWAITING_PAYMENT', 'CONFIRMED'].includes(b.status) && (
                  <button className="btn outline" onClick={() => handleCancel(b.id)}>
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="rich-card" style={{ padding: 18, marginTop: 20 }}>
          <h3>{selected.bookingReference} Timeline</h3>
          {(selected.statusHistory || []).map((h) => (
            <div key={h.id} style={{ fontSize: 13, marginBottom: 4 }}>
              • {h.fromStatus || 'NEW'} → <strong>{h.toStatus}</strong> ({h.actorRole}) {h.reason ? `— ${h.reason}` : ''}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
