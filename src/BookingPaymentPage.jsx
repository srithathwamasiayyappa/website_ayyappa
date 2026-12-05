import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function BookingPaymentPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const bookingId = Number(params.get('bookingId') || 0);

  const [instructions, setInstructions] = useState(null);
  const [statusData, setStatusData] = useState(null);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionRef, setTransactionRef] = useState('');
  const [submittedAmount, setSubmittedAmount] = useState('');
  const [transferDate, setTransferDate] = useState(new Date().toISOString().slice(0, 10));
  const [evidenceBase64, setEvidenceBase64] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const loadData = async () => {
    if (!bookingId) return;
    const stRes = await websiteAuthorizedFetch(`${API_BASE}/bookings/${bookingId}/payment-status`);
    if (stRes.ok) {
      const stJson = await stRes.json();
      setStatusData(stJson);
      setSubmittedAmount(String(Number(stJson.totalAmountInr || 0).toFixed(2)));
    }
    const instRes = await websiteAuthorizedFetch(
      `${API_BASE}/bookings/${bookingId}/payment-instructions?platform=web`,
    );
    const instJson = await instRes.json();
    if (!instRes.ok) {
      setError(instJson?.message || 'Payment instructions unavailable');
    } else {
      setInstructions(instJson);
      setSubmittedAmount(String(Number(instJson.expectedAmountInr || 0).toFixed(2)));
      setError('');
    }
  };

  useEffect(() => {
    loadData();
  }, [bookingId]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvidenceFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setEvidenceBase64(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmitEvidence = async (e) => {
    e.preventDefault();
    if (!confirmed || !evidenceBase64) {
      notify?.('Attach payment screenshot and confirm ownership', 'error');
      return;
    }
    const res = await websiteAuthorizedFetch(
      `${API_BASE}/bookings/${bookingId}/payment-evidence?platform=web`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: `web-pay-${bookingId}-${Date.now()}`,
          paymentMethod,
          transactionRef,
          submittedAmountInr: Number(submittedAmount || 0),
          transferDate,
          evidenceConfirmed: true,
          evidenceFileName: evidenceFileName || 'payment-proof.png',
          evidenceBase64Data: evidenceBase64,
        }),
      },
    );
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Failed to submit payment evidence', 'error');
      return;
    }
    notify?.('Payment evidence submitted for Dharmakartha reconciliation', 'success');
    loadData();
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DIRECT TEMPLE PAYMENT</span>
      <h2>{tr('paymentTitle')}</h2>

      {statusData && (
        <div className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
          <strong>{statusData.bookingReference}</strong> — Booking: {statusData.status} • Payment:{' '}
          <strong>{statusData.payment?.paymentStatus || statusData.paymentStatus}</strong>
        </div>
      )}

      {statusData?.receipt && (
        <div className="rich-card" style={{ padding: 18, marginBottom: 16, borderColor: '#2e7d32' }}>
          <h3>Digital Booking Receipt</h3>
          <p>Receipt No: <strong>{statusData.receipt.receiptNumber}</strong></p>
          <p>Verification Code: <strong>{statusData.receipt.verificationCode}</strong></p>
          <p>Verified Amount: ₹{Number(statusData.receipt.verifiedAmountInr).toFixed(2)}</p>
          <button className="btn outline" onClick={() => window.print()}>Print Receipt</button>
        </div>
      )}

      {error && (
        <div className="rich-card" style={{ padding: 16, color: '#b3261e', marginBottom: 16 }}>
          {error}
        </div>
      )}

      {instructions && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="rich-card" style={{ padding: 18 }}>
            <h3>Pay Directly to {instructions.templeName}</h3>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#1b5e20' }}>
              ₹{Number(instructions.expectedAmountInr).toFixed(2)}
            </p>
            {instructions.destination?.upiId && (
              <p><strong>UPI ID:</strong> {instructions.destination.upiId}</p>
            )}
            {instructions.upiQrPayload && (
              <pre style={{ fontSize: 11, background: '#f5efe2', padding: 10, borderRadius: 8, overflowX: 'auto' }}>
                {instructions.upiQrPayload}
              </pre>
            )}
            {instructions.destination?.accountHolderName && (
              <>
                <p><strong>Account Holder:</strong> {instructions.destination.accountHolderName}</p>
                <p><strong>Account No:</strong> {instructions.destination.accountNumberMasked}</p>
                <p><strong>IFSC:</strong> {instructions.destination.ifscCode}</p>
              </>
            )}
          </div>

          <form onSubmit={handleSubmitEvidence} className="rich-card" style={{ padding: 18 }}>
            <h3>Submit Payment Evidence</h3>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }}>
              <option value="UPI">UPI</option>
              <option value="BANK_TRANSFER">Bank Transfer (IMPS/NEFT/RTGS)</option>
            </select>
            <input required placeholder="Transaction ID / UTR *" value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
            <input required type="number" step="0.01" placeholder="Amount Transferred (INR)" value={submittedAmount} onChange={(e) => setSubmittedAmount(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
            <input required type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
            <input required type="file" accept="image/*,application/pdf" onChange={handleFile} style={{ display: 'block', marginBottom: 10 }} />
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              <span style={{ fontSize: 13 }}>I confirm this evidence belongs to this booking.</span>
            </label>
            <button type="submit" className="btn primary">{tr('submitPaymentProof')}</button>
          </form>
        </div>
      )}
    </section>
  );
}
