import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function TempleProductsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const templeId = Number(params.get('templeId') || 1);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const qs = filter === 'prasadam' ? '?isPrasadam=true' : filter === 'free' ? '?freeOnly=true' : '';
      const res = await fetch(`${API_BASE}/temples/${templeId}/products${qs}`);
      setProducts(res.ok ? await res.json() : []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [templeId, filter]);

  const handleReserve = async (item) => {
    const res = await websiteAuthorizedFetch(`${API_BASE}/product-reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templeId,
        productId: item.id,
        quantity: 1,
        idempotencyKey: `web-prd-${item.id}-${Date.now()}`,
        pickupDate: new Date().toISOString().slice(0, 10),
        pickupWindow: '08:00 - 12:00',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Reservation failed', 'error');
      return;
    }
    notify?.(`Reserved (${json.reservationReference}) for temple pickup`, 'success');
    loadProducts();
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <span className="tag">TEMPLE STORE &amp; PRASADAM PICKUP</span>
          <h2>{tr('productsTitle')}</h2>
        </div>
        <Link to="/my-activities" className="btn outline">My Reservations &amp; QR Passes</Link>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'prasadam', 'free'].map((f) => (
          <button key={f} className={filter === f ? 'btn primary' : 'btn outline'} onClick={() => setFilter(f)}>
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading temple products...</p>
      ) : products.length === 0 ? (
        <div className="rich-card" style={{ padding: 20 }}>
          <p>No published products or prasadam available for Temple #{templeId}.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {products.map((p) => (
            <div key={p.id} className="rich-card" style={{ padding: 16 }}>
              <strong>{p.name}</strong>
              <p style={{ fontSize: 13, margin: '6px 0' }}>
                {p.pricingModel === 'FREE' ? 'FREE' : `₹${Number(p.priceInr).toFixed(2)}`} • Stock: {p.availableStock} {p.unit}
              </p>
              {p.allergens && <p style={{ fontSize: 12, color: '#8a5600' }}>Allergens: {p.allergens}</p>}
              <button
                className="btn primary"
                disabled={p.availableStock <= 0}
                onClick={() => handleReserve(p)}
              >
                {p.availableStock > 0 ? 'Reserve for Temple Pickup' : 'Out of Stock'}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
