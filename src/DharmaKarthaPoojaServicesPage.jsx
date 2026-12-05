import React, { useEffect, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DharmaKarthaPoojaServicesPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const [temples, setTemples] = useState([]);
  const [templeId, setTempleId] = useState('');
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [pricingModel, setPricingModel] = useState('FIXED');
  const [basePriceInr, setBasePriceInr] = useState('251');

  useEffect(() => {
    Promise.all([
      websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API_BASE}/pooja-categories`).then((r) => (r.ok ? r.json() : [])),
    ]).then(([tList, cList]) => {
      const tArr = Array.isArray(tList) ? tList : tList?.data || [];
      setTemples(tArr);
      if (tArr.length > 0) setTempleId(String(tArr[0].id));
      const cArr = Array.isArray(cList) ? cList : [];
      setCategories(cArr);
      if (cArr.length > 0) setCategoryId(String(cArr[0].id));
    });
  }, []);

  const loadServices = async (tid) => {
    if (!tid) return;
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/pooja-services`);
    if (res.ok) setServices(await res.json());
  };

  useEffect(() => {
    loadServices(templeId);
  }, [templeId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!templeId || !categoryId || !name.trim()) return;
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/pooja-services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categoryId: Number(categoryId),
        name: name.trim(),
        pricingModel,
        basePriceInr: pricingModel === 'FREE' ? 0 : Number(basePriceInr || 0),
        status: 'PUBLISHED',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Failed to create service', 'error');
      return;
    }
    setName('');
    notify?.('Pooja service published', 'success');
    loadServices(templeId);
  };

  const handleGenerate14Days = async (serviceId) => {
    const today = new Date();
    const fromDate = today.toISOString().slice(0, 10);
    const toDate = new Date(today.getTime() + 14 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/pooja-services/${serviceId}/schedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheduleType: 'RECURRING_DAILY',
        startDate: fromDate,
        endDate: toDate,
        startTime: '06:00',
        endTime: '11:00',
        slotDurationMin: 30,
        maxBookingsPerSlot: 5,
        maxParticipantsPerSlot: 20,
      }),
    });
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/pooja-services/${serviceId}/generate-slots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromDate, toDate }),
    });
    const json = await res.json();
    notify?.(`Generated ${json?.generatedCount ?? 0} slot(s)`, 'success');
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DHARMAKARTHA PORTAL</span>
      <h2>{tr('dkServicesTitle')}</h2>

      <div className="rich-card" style={{ padding: 18, marginBottom: 20 }}>
        <label>Select Temple: </label>
        <select value={templeId} onChange={(e) => setTempleId(e.target.value)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 10, marginTop: 14 }}>
          <input required placeholder="Pooja Service Name" value={name} onChange={(e) => setName(e.target.value)} />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
            <option value="FREE">FREE</option>
            <option value="FIXED">FIXED</option>
            <option value="PER_PARTICIPANT">PER_PARTICIPANT</option>
            <option value="FAMILY_PACKAGE">FAMILY_PACKAGE</option>
          </select>
          <input
            type="number"
            disabled={pricingModel === 'FREE'}
            value={basePriceInr}
            onChange={(e) => setBasePriceInr(e.target.value)}
            placeholder="Price (INR)"
          />
          <button type="submit" className="btn primary">Create &amp; Publish</button>
        </form>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {services.map((s) => (
          <div key={s.id} className="rich-card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{s.name}</strong>
              <div style={{ fontSize: 13 }}>
                {s.pricingModel} • ₹{Number(s.basePriceInr).toFixed(2)} • Status: {s.status}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn outline" onClick={() => handleGenerate14Days(s.id)}>
                Generate 14d Slots
              </button>
              <button
                className="btn outline"
                onClick={async () => {
                  await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/pooja-services/${s.id}`, {
                    method: 'DELETE',
                  });
                  loadServices(templeId);
                }}
              >
                Archive / Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
