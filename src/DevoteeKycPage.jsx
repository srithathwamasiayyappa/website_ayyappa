import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DevoteeKycPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [statusData, setStatusData] = useState(null);
  const [fullLegalName, setFullLegalName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [docType, setDocType] = useState('DRIVING_LICENCE');
  const [maskedDocNumber, setMaskedDocNumber] = useState('');
  const [fileBase64, setFileBase64] = useState('');
  const [fileName, setFileName] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const loadStatus = async () => {
    const res = await websiteAuthorizedFetch(`${API_BASE}/users/me/verification`);
    if (res.ok) {
      const json = await res.json();
      setStatusData(json);
      if (json?.verification?.fullLegalName) setFullLegalName(json.verification.fullLegalName);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setFileBase64(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consentAccepted) {
      notify?.('Please accept the verification privacy notice', 'error');
      return;
    }
    try {
      const saveRes = await websiteAuthorizedFetch(`${API_BASE}/users/me/verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyId: statusData?.policy?.id || undefined,
          fullLegalName,
          city,
          state: stateName,
          pinCode,
          consentAccepted: true,
        }),
      });
      if (!saveRes.ok) throw new Error('Failed to save personal details');

      if (fileBase64) {
        const docRes = await websiteAuthorizedFetch(`${API_BASE}/users/me/verification/documents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: 'IDENTITY_PROOF',
            docType,
            maskedDocNumber: maskedDocNumber || undefined,
            fileName: fileName || 'identity-proof.png',
            base64Data: fileBase64,
          }),
        });
        if (!docRes.ok) throw new Error('Failed to upload identity proof');
      }

      const subRes = await websiteAuthorizedFetch(`${API_BASE}/users/me/verification/submit`, {
        method: 'POST',
      });
      if (!subRes.ok) throw new Error('Failed to submit KYC for review');
      notify?.('Identity verification submitted for review', 'success');
      loadStatus();
    } catch (err) {
      notify?.(err?.message || 'KYC submission failed', 'error');
    }
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">PURPOSE-SPECIFIC IDENTITY VERIFICATION</span>
      <h2>{tr('kycTitle')}</h2>
      {statusData && (
        <div className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
          <strong>Current Status: {statusData.effectiveStatus}</strong>
          <p style={{ fontSize: 13, marginTop: 6 }}>{statusData.policy?.purposeDescription}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rich-card" style={{ padding: 20, maxWidth: 640 }}>
        <input required placeholder="Full Legal Name *" value={fullLegalName} onChange={(e) => setFullLegalName(e.target.value)} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 8 }}>
          <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <input placeholder="State" value={stateName} onChange={(e) => setStateName(e.target.value)} />
          <input placeholder="PIN Code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <select value={docType} onChange={(e) => setDocType(e.target.value)}>
            <option value="DRIVING_LICENCE">Driving Licence</option>
            <option value="PASSPORT">Passport</option>
            <option value="VOTER_ID">Voter ID</option>
          </select>
          <input placeholder="Masked Document Number" value={maskedDocNumber} onChange={(e) => setMaskedDocNumber(e.target.value)} />
        </div>
        <label style={{ display: 'block', marginBottom: 8 }}>
          Identity Proof (JPG, PNG, WebP, PDF):
          <input type="file" accept="image/*,application/pdf" onChange={handleFileChange} style={{ display: 'block', marginTop: 4 }} />
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <input type="checkbox" checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} />
          <span style={{ fontSize: 13 }}>I have read the verification privacy notice and consent to review.</span>
        </label>
        <button type="submit" className="btn primary">{tr('submitKyc')}</button>
      </form>
    </section>
  );
}
