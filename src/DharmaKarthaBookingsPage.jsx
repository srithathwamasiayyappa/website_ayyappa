import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DharmaKarthaBookingsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [temples, setTemples] = useState([]);
  const [templeId, setTempleId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setTemples(list);
        if (list.length > 0) setTempleId(String(list[0].id));
      });
  }, []);

  const loadBookings = async (tid) => {
    if (!tid) return;
    const [bRes, aRes] = await Promise.all([
      websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/bookings`),
      websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/bookings/analytics`),
    ]);
    if (bRes.ok) setBookings(await bRes.json());
    if (aRes.ok) setAnalytics(await aRes.json());
  };

  useEffect(() => {
    loadBookings(templeId);
  }, [templeId]);

  const handleAction = async (bookingId, action, body = {}) => {
    const res = await websiteAuthorizedFetch(
      `${API_BASE}/dharma-kartha/temples/${templeId}/bookings/${bookingId}/${action}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || `Action ${action} failed`, 'error');
      return;
    }
    notify?.(`Booking updated (${json.status})`, 'success');
    loadBookings(templeId);
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DHARMAKARTHA PORTAL</span>
      <h2>{tr('dkBookingsTitle')}</h2>

      <div className="rich-card" style={{ padding: 18, marginBottom: 16 }}>
        <label>Select Temple: </label>
        <select value={templeId} onChange={(e) => setTempleId(e.target.value)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        {analytics && (
          <div style={{ marginTop: 10, fontSize: 13 }}>
            Total Services: <strong>{analytics.totalServices}</strong> • Published:{' '}
            <strong>{analytics.publishedServices}</strong> • Total Bookings:{' '}
            <strong>{analytics.totalBookings}</strong>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {bookings.map((b) => (
          <div key={b.id} className="rich-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{b.bookingReference} — {b.serviceNameSnapshot}</strong>
              <span className="tag">{b.status}</span>
            </div>
            <p style={{ fontSize: 13, margin: '6px 0' }}>
              Devotee: {b.user?.fullName || 'Devotee'} • {String(b.bookingDate).slice(0, 10)} ({b.slotTimeLabel}) • ₹{Number(b.totalAmountInr).toFixed(2)} ({b.paymentStatus})
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              {b.status === 'REQUEST_SUBMITTED' && (
                <>
                  <button className="btn primary" onClick={() => handleAction(b.id, 'approve')}>
                    Approve
                  </button>
                  <button
                    className="btn outline"
                    onClick={() => {
                      const reason = window.prompt('Rejection reason:');
                      if (reason) handleAction(b.id, 'reject', { reason });
                    }}
                  >
                    Reject
                  </button>
                </>
              )}
              {b.status === 'CONFIRMED' && (
                <button className="btn primary" onClick={() => handleAction(b.id, 'complete')}>
                  Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
