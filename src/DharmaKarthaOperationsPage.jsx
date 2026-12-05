import React, { useEffect, useRef, useState } from 'react';
import { websiteAuthorizedFetch } from './apiClient';
import { useLanguage } from './LanguageContext';
import { getM4M6Text } from './m4m6Translations';

const API_BASE =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

export default function DharmaKarthaOperationsPage({ notify }) {
  const { currentLanguage } = useLanguage();
  const tr = (k) => getM4M6Text(currentLanguage, k);

  const [temples, setTemples] = useState([]);
  const [templeId, setTempleId] = useState('');
  const [products, setProducts] = useState([]);
  const [report, setReport] = useState(null);
  const [detailedReport, setDetailedReport] = useState(null);
  const [reportType, setReportType] = useState('bookings');
  const [datePreset, setDatePreset] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [passCode, setPassCode] = useState('');

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);

  useEffect(() => {
    websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setTemples(list);
        if (list.length > 0) setTempleId(String(list[0].id));
      });
  }, []);

  const loadData = async (tid) => {
    if (!tid) return;
    const [pRes, rRes] = await Promise.all([
      websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/products`),
      websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${tid}/reports/operations`),
    ]);
    if (pRes.ok) setProducts(await pRes.json());
    if (rRes.ok) setReport(await rRes.json());
  };

  const loadDetailedReport = async (tid, type, preset, from, to) => {
    if (!tid) return;
    const params = new URLSearchParams({ type, preset });
    if (preset === 'custom' && from) params.set('fromDate', from);
    if (preset === 'custom' && to) params.set('toDate', to);
    const res = await websiteAuthorizedFetch(
      `${API_BASE}/dharma-kartha/temples/${tid}/reports/detail?${params.toString()}`,
    );
    if (res.ok) setDetailedReport(await res.json());
  };

  useEffect(() => {
    loadData(templeId);
  }, [templeId]);

  useEffect(() => {
    loadDetailedReport(templeId, reportType, datePreset, fromDate, toDate);
  }, [templeId, reportType, datePreset, fromDate, toDate]);

  const stopCamera = () => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const submitPassCode = async (codeToVerify) => {
    const clean = String(codeToVerify || '').trim();
    if (!clean) return;
    const res = await websiteAuthorizedFetch(`${API_BASE}/dharma-kartha/temples/${templeId}/check-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passCode: clean }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify?.(json?.message || 'Check-in failed', 'error');
      return;
    }
    notify?.(`Checked in ${json.resourceType} #${json.resourceId}`, 'success');
    setPassCode('');
    loadData(templeId);
  };

  const startCameraScan = async () => {
    setCameraError('');
    if (typeof window === 'undefined' || !('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(tr('cameraUnavailable'));
      return;
    }
    try {
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play?.().catch(() => {});
        }
      }, 60);

      scanTimerRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            const detected = codes[0].rawValue;
            stopCamera();
            setPassCode(detected);
            await submitPassCode(detected);
          }
        } catch {}
      }, 450);
    } catch {
      setCameraError(tr('cameraDenied'));
      stopCamera();
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    await submitPassCode(passCode);
  };

  const downloadExport = async (format) => {
    const params = new URLSearchParams({ type: reportType, preset: datePreset });
    if (datePreset === 'custom' && fromDate) params.set('fromDate', fromDate);
    if (datePreset === 'custom' && toDate) params.set('toDate', toDate);
    const res = await websiteAuthorizedFetch(
      `${API_BASE}/dharma-kartha/temples/${templeId}/reports/export.${format}?${params.toString()}`,
    );
    if (!res.ok) {
      notify?.(`Unable to export ${format.toUpperCase()}`, 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `temple-${templeId}-${reportType}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="container section-block" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <span className="tag">DHARMAKARTHA PORTAL</span>
      <h2>{tr('dkOpsTitle')}</h2>

      <div className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
        <label>Temple: </label>
        <select value={templeId} onChange={(e) => setTempleId(e.target.value)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      {report && (
        <div className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
          <h3 style={{ marginTop: 0 }}>{tr('tabReports')}</h3>
          <p>{tr('reportBookings')}: {report.bookings?.total} (Confirmed: {report.bookings?.confirmed})</p>
          <p>Verified Temple Receipts: ₹{report.financials?.verifiedTemplePaymentsInr}</p>
          <p>{tr('tabProducts')}: {report.inventory?.totalProducts} ({tr('reportLowStock')}: {report.inventory?.lowStockCount})</p>
          <p>{tr('tabCheckIn')}: {report.events?.totalCheckIns}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14, alignItems: 'center' }}>
            <label>
              {tr('reportType')}:{' '}
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="bookings">{tr('reportBookings')}</option>
                <option value="payments">{tr('reportPayments')}</option>
                <option value="refunds">{tr('reportRefunds')}</option>
                <option value="inventory">{tr('reportInventory')}</option>
                <option value="low_stock">{tr('reportLowStock')}</option>
                <option value="events">{tr('reportEvents')}</option>
                <option value="staff">{tr('reportStaff')}</option>
                <option value="support">{tr('reportSupport')}</option>
              </select>
            </label>
            <label>
              {tr('datePreset')}:{' '}
              <select value={datePreset} onChange={(e) => setDatePreset(e.target.value)}>
                <option value="all">All</option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="this_month">This Month</option>
                <option value="custom">Custom</option>
              </select>
            </label>
            {datePreset === 'custom' && (
              <>
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              </>
            )}
            <button type="button" className="btn outline" onClick={() => downloadExport('csv')}>
              {tr('downloadCsv')}
            </button>
            <button type="button" className="btn primary" onClick={() => downloadExport('pdf')}>
              {tr('downloadPdf')}
            </button>
          </div>

          {detailedReport && (
            <div style={{ overflowX: 'auto', marginTop: 14 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr>
                    {(detailedReport.columns || []).map((c) => (
                      <th key={c} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(detailedReport.rows || []).length === 0 ? (
                    <tr>
                      <td colSpan={(detailedReport.columns || []).length || 1} style={{ padding: 10 }}>
                        {tr('noRecords')}
                      </td>
                    </tr>
                  ) : (
                    (detailedReport.rows || []).slice(0, 25).map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} style={{ padding: '6px 8px', borderBottom: '1px solid #eee' }}>{cell}</td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleCheckIn} className="rich-card" style={{ padding: 16, marginBottom: 16 }}>
        <h3>{tr('tabCheckIn')}</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {!cameraActive ? (
            <button type="button" className="btn outline" onClick={startCameraScan}>
              {tr('startCameraScan')}
            </button>
          ) : (
            <button type="button" className="btn outline" onClick={stopCamera}>
              {tr('stopCameraScan')}
            </button>
          )}
        </div>
        {cameraError && (
          <p style={{ color: '#991b1b', fontSize: 13, marginBottom: 8 }}>{cameraError}</p>
        )}
        {cameraActive && (
          <div style={{ marginBottom: 12 }}>
            <video ref={videoRef} playsInline muted style={{ width: '100%', maxWidth: 360, borderRadius: 10 }} />
          </div>
        )}
        <input
          required
          placeholder={tr('passCodePlaceholder')}
          value={passCode}
          onChange={(e) => setPassCode(e.target.value)}
          style={{ padding: 8, marginRight: 8, minWidth: 240 }}
        />
        <button type="submit" className="btn primary">{tr('verifyCheckIn')}</button>
      </form>

      <div style={{ display: 'grid', gap: 10 }}>
        {products.map((p) => (
          <div key={p.id} className="rich-card" style={{ padding: 14 }}>
            <strong>{p.name}</strong> ({p.status}) — Stock: {p.availableStock} • Reserved: {p.reservedStock}
          </div>
        ))}
      </div>
    </section>
  );
}
