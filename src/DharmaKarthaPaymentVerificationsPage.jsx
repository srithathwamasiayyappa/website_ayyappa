import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DharmaKarthaPaymentVerificationsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [temples, setTemples] = useState([]);
  const [templeId, setTempleId] = useState('');
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setTemples(list);
        if (list.length > 0) setTempleId(String(list[0].id));
      });
  }, []);

  const loadPayments = async (tid) => {
    if (!tid) return;
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/payment-verifications`);
    if (res.ok) setPayments(await res.json());
  };

  useEffect(() => {
    loadPayments(templeId);
  }, [templeId]);

  const handleApprove = async (p) => {
    const reconRef = window.prompt('Enter Bank Statement / Reconciliation Reference:');
    if (!reconRef) return;
    const res = await websiteAuthorizedFetch(
      `${API_BASE}/dharma-kartha/temples/${templeId}/payment-verifications/${p.id}/approve`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receivedAmountInr: Number(p.expectedAmountInr),
          reconciliationRef: reconRef,
          reconciliationDate: new Date().toISOString().slice(0, 10),
          confirmedFundsReceived: true,
        }),
      },
    );
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Verification failed', 'error');
      return;
    }
    notify?.(
      json?.bookingConfirmed ? 'Payment verified & booking confirmed' : 'Payment verified; slot resolution needed',
      'success',
    );
    loadPayments(templeId);
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DHARMAKARTHA PORTAL</span>
      <h2>{tr('dkVerificationsTitle')}</h2>

      <div className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
        <label>Select Temple: </label>
        <select value={templeId} onChange={(e) => setTempleId(e.target.value)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {payments.map((p) => (
          <div key={p.id} className="rich-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{p.booking?.bookingReference} — {p.booking?.serviceNameSnapshot}</strong>
              <span className="tag">{p.paymentStatus}</span>
            </div>
            <p style={{ fontSize: 13, margin: '6px 0' }}>
              Expected: ₹{Number(p.expectedAmountInr).toFixed(2)} • Ref: {p.submissions?.[0]?.rawTransactionRef || '—'}
            </p>
            {['EVIDENCE_SUBMITTED', 'UNDER_REVIEW', 'AMOUNT_MISMATCH', 'LATE_PAYMENT_REVIEW'].includes(p.paymentStatus) && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn primary" onClick={() => handleApprove(p)}>
                  Verify Funds &amp; Confirm Booking
                </button>
                <button
                  className="btn outline"
                  onClick={async () => {
                    const reason = window.prompt('Rejection reason:');
                    if (!reason) return;
                    await websiteAuthorizedFetch(
                      `${API_BASE}/dharma-kartha/temples/${templeId}/payment-verifications/${p.id}/reject`,
                      {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ reason }),
                      },
                    );
                    loadPayments(templeId);
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
