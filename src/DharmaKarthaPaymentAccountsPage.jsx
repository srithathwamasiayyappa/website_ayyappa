import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DharmaKarthaPaymentAccountsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [temples, setTemples] = useState([]);
  const [templeId, setTempleId] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [holderName, setHolderName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setTemples(list);
        if (list.length > 0) setTempleId(String(list[0].id));
      });
  }, []);

  const loadAccounts = async (tid) => {
    if (!tid) return;
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/payment-accounts`);
    if (res.ok) setAccounts(await res.json());
  };

  useEffect(() => {
    loadAccounts(templeId);
  }, [templeId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/payment-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        primaryMethod: upiId ? 'UPI' : 'BANK_TRANSFER',
        accountHolderName: holderName,
        legalEntityName: holderName,
        bankName: bankName || undefined,
        accountNumber: accountNumber || undefined,
        confirmAccountNumber: confirmAccountNumber || undefined,
        ifscCode: ifscCode ? ifscCode.toUpperCase() : undefined,
        upiId: upiId || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Failed to save payment account', 'error');
      return;
    }
    notify?.('Payment account draft saved', 'success');
    loadAccounts(templeId);
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DHARMAKARTHA PORTAL</span>
      <h2>{tr('dkAccountsTitle')}</h2>

      <div className="rich-card" style={{ padding: 18, marginBottom: 18 }}>
        <label>Select Temple: </label>
        <select value={templeId} onChange={(e) => setTempleId(e.target.value)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
          <input required placeholder="Temple / Trust Account Holder Name *" value={holderName} onChange={(e) => setHolderName(e.target.value)} />
          <input placeholder="UPI ID (e.g. temple@sbi)" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
          <input placeholder="Bank Name" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          <input placeholder="IFSC Code (e.g. SBIN0001234)" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} />
          <input placeholder="Bank Account Number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
          <input placeholder="Confirm Bank Account Number" value={confirmAccountNumber} onChange={(e) => setConfirmAccountNumber(e.target.value)} />
          <button type="submit" className="btn primary">Save Account Draft</button>
        </form>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {accounts.map((a) => (
          <div key={a.id} className="rich-card" style={{ padding: 16 }}>
            <strong>Account #{a.id} — {a.status}</strong> (Primary: {a.primaryMethod})
            <div style={{ fontSize: 13, marginTop: 6 }}>
              {(a.versions || []).map((v) => (
                <div key={v.id}>
                  v{v.versionNumber}: {v.status} • UPI: {v.upiId || '—'} • Bank: {v.accountNumberMasked || '—'} ({v.ifscCode || '—'})
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
