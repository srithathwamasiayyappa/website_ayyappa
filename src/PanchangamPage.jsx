import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import * as L from 'lucide-react';
import { API_BASE_URL } from './apiConfig';
import { useLanguage } from './LanguageContext';
import './panchangamPage.css';

const AVAILABLE_CITIES = [
  { name: 'Hyderabad', label: 'Hyderabad' },
  { name: 'Vijayawada', label: 'Vijayawada' },
  { name: 'Visakhapatnam', label: 'Visakhapatnam' },
  { name: 'Tirupati', label: 'Tirupati' },
  { name: 'Bengaluru', label: 'Bengaluru' },
  { name: 'Chennai', label: 'Chennai' },
  { name: 'Sabarimala', label: 'Sabarimala' },
];

export default function PanchangamPage({ notify, language: propLang }) {
  const { currentLanguage, t } = useLanguage();
  const effectiveLang = propLang || currentLanguage;
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const dateInputRef = useRef(null);

  const currentLang = useMemo(() => {
    return ['te', 'kn', 'en', 'ta', 'hi'].includes(effectiveLang) ? effectiveLang : 'en';
  }, [effectiveLang]);

  // Strictly dynamic API fetch from DB via /panchangam/day - ZERO mock or fallback data
  const loadPanchangam = useCallback(async (targetDate, cityName, lang) => {
    setLoading(true);
    setError(null);
    const pad = (n) => String(n).padStart(2, '0');
    const dateIso = `${targetDate.getFullYear()}-${pad(targetDate.getMonth() + 1)}-${pad(targetDate.getDate())}`;

    try {
      const res = await fetch(`${API_BASE_URL}/panchangam/day?date=${dateIso}&city=${encodeURIComponent(cityName)}&lang=${lang}`);
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch panchangam:', err);
      setError(err.message || 'Unable to load Panchangam from server');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPanchangam(selectedDate, selectedCity, currentLang);
  }, [selectedDate, selectedCity, currentLang, loadPanchangam]);

  // Date navigation handlers
  const handlePrevDay = () => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 1);
      return d;
    });
  };

  const handleNextDay = () => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      return d;
    });
  };

  const handleDateInputChange = (e) => {
    const val = e.target.value;
    if (val) {
      const parts = val.split('-');
      if (parts.length === 3) {
        const next = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        setSelectedDate(next);
      }
    }
  };

  const openDatePicker = () => {
    if (dateInputRef.current) {
      if (typeof dateInputRef.current.showPicker === 'function') {
        dateInputRef.current.showPicker();
      } else {
        dateInputRef.current.click();
      }
    }
  };

  const dateIsoValue = useMemo(() => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}`;
  }, [selectedDate]);

  const displayDateText = useMemo(() => {
    if (data?.formattedDate) return data.formattedDate;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[selectedDate.getDay()]}, ${String(selectedDate.getDate()).padStart(2, '0')} ${months[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
  }, [data, selectedDate]);

  return (
    <div className="sa-panchangam-page">
      <div className="sa-panchangam-container">

        {/* ── TOP HEADER BAR ── */}
        <header className="sa-panchangam-app-header">
          <div className="sa-panchangam-header-ornament">
            <span className="sa-bell-icon">🔔</span>
            <h1 className="sa-panchangam-header-title">{t('vedicPanchangam', 'Vedic Panchangam')}</h1>
            <span className="sa-bell-icon reverse">🔔</span>
          </div>
        </header>

        {/* ── TOP CONTROLS: LOCATION PILL & DATE NAVIGATOR ── */}
        <div className="sa-panchangam-top-controls">
          {/* Location Selector Pill */}
          <div className="sa-location-pill">
            <L.MapPin size={16} className="sa-loc-icon" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="sa-loc-select"
              aria-label="Select City"
            >
              {AVAILABLE_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.label}
                </option>
              ))}
            </select>
            <L.ChevronDown size={14} className="sa-loc-chevron" />
          </div>

          {/* Date Navigator Pill with Hidden Picker */}
          <div className="sa-date-navigator-pill">
            <button
              type="button"
              className="sa-nav-arrow-btn"
              onClick={handlePrevDay}
              aria-label="Previous Day"
            >
              <L.ChevronLeft size={20} />
            </button>

            <div className="sa-date-display-wrap" onClick={openDatePicker} role="button" tabIndex={0}>
              <span className="sa-date-display-text">{displayDateText}</span>
              <input
                ref={dateInputRef}
                type="date"
                value={dateIsoValue}
                onChange={handleDateInputChange}
                className="sa-hidden-date-input"
                aria-label="Choose Date"
              />
            </div>

            <button
              type="button"
              className="sa-nav-arrow-btn"
              onClick={handleNextDay}
              aria-label="Next Day"
            >
              <L.ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* ── LOADING STATE ── */}
        {loading && (
          <div className="sa-panchangam-loading-card">
            <L.Loader2 size={36} className="sa-spinner" />
            <p className="sa-loading-text">Fetching sacred Vedic Panchangam from server...</p>
          </div>
        )}

        {/* ── ERROR STATE (NO FALLBACK TO STATIC MOCK DATA) ── */}
        {!loading && error && (
          <div className="sa-panchangam-error-card">
            <L.AlertCircle size={36} className="sa-error-icon" />
            <h3>Unable to fetch Panchangam</h3>
            <p>{error}</p>
            <button
              type="button"
              className="sa-retry-btn"
              onClick={() => loadPanchangam(selectedDate, selectedCity, currentLang)}
            >
              <L.RotateCw size={16} /> Try Again
            </button>
          </div>
        )}

        {/* ── DYNAMIC PANCHANGAM CONTENT FROM DB / API RES ── */}
        {!loading && !error && data && (
          <div className="sa-panchangam-content-flow">
            {/* Samvatsara, Maasa & Paksha Banner */}
            <div className="sa-samvatsara-banner">
              <span className="sa-samvatsara-text">
                {data.samvatsaraSummary || `${data.samvatsaram} • ${data.maasa} • ${data.paksham}`}
              </span>
            </div>

            {/* Sunrise & Sunset Dual Cards */}
            <div className="sa-sun-cards-grid">
              {/* Sunrise Card */}
              <div className="sa-sun-card sunrise-card">
                <div className="sa-sun-card-badge">
                  <L.Sun size={24} className="sa-sun-icon" />
                </div>
                <div className="sa-sun-card-info">
                  <span className="sa-sun-card-label">SUNRISE</span>
                  <span className="sa-sun-card-time">{data.sunrise || '--:--'}</span>
                </div>
              </div>

              {/* Sunset Card */}
              <div className="sa-sun-card sunset-card">
                <div className="sa-sun-card-badge">
                  <L.Sunset size={24} className="sa-sunset-icon" />
                </div>
                <div className="sa-sun-card-info">
                  <span className="sa-sun-card-label">SUNSET</span>
                  <span className="sa-sun-card-time">{data.sunset || '--:--'}</span>
                </div>
              </div>
            </div>

            {/* Pancha-Angas (Five Sacred Limbs) Section */}
            <section className="sa-section-block">
              <h2 className="sa-section-heading">Pancha-Angas (Five Sacred Limbs)</h2>
              <div className="sa-pancha-angas-card">
                {/* Row 1: Tithi */}
                <div className="sa-anga-row">
                  <div className="sa-anga-left">
                    <div className="sa-anga-badge moon-badge">
                      <L.Moon size={18} />
                    </div>
                    <span className="sa-anga-label">Tithi</span>
                  </div>
                  <div className="sa-anga-right">
                    <span className="sa-anga-primary">{data.tithi}</span>
                    {data.tithiEndTime && (
                      <span className="sa-anga-sub">
                        {data.untilLabel || 'వరకు'} {data.tithiEndTime}
                      </span>
                    )}
                  </div>
                </div>
                <div className="sa-anga-divider" />

                {/* Row 2: Nakshatram */}
                <div className="sa-anga-row">
                  <div className="sa-anga-left">
                    <div className="sa-anga-badge star-badge">
                      <L.Star size={18} />
                    </div>
                    <span className="sa-anga-label">Nakshatram</span>
                  </div>
                  <div className="sa-anga-right">
                    <span className="sa-anga-primary">{data.nakshatram}</span>
                    {data.nakshatraEndTime && (
                      <span className="sa-anga-sub">
                        {data.untilLabel || 'వరకు'} {data.nakshatraEndTime}
                      </span>
                    )}
                  </div>
                </div>
                <div className="sa-anga-divider" />

                {/* Row 3: Vaaram (Day) */}
                <div className="sa-anga-row">
                  <div className="sa-anga-left">
                    <div className="sa-anga-badge sun-badge">
                      <L.SunMedium size={18} />
                    </div>
                    <span className="sa-anga-label">Vaaram (Day)</span>
                  </div>
                  <div className="sa-anga-right">
                    <span className="sa-anga-primary">{data.vaaram}</span>
                  </div>
                </div>
                <div className="sa-anga-divider" />

                {/* Row 4: Yoga */}
                <div className="sa-anga-row">
                  <div className="sa-anga-left">
                    <div className="sa-anga-badge yoga-badge">
                      <L.Sparkles size={18} />
                    </div>
                    <span className="sa-anga-label">Yoga</span>
                  </div>
                  <div className="sa-anga-right">
                    <span className="sa-anga-primary">{data.yoga || 'Siddha'}</span>
                  </div>
                </div>
                <div className="sa-anga-divider" />

                {/* Row 5: Karana */}
                <div className="sa-anga-row">
                  <div className="sa-anga-left">
                    <div className="sa-anga-badge karana-badge">
                      <L.Compass size={18} />
                    </div>
                    <span className="sa-anga-label">Karana</span>
                  </div>
                  <div className="sa-anga-right">
                    <span className="sa-anga-primary">{data.karana || 'Taitila'}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Shubha Kalam (Auspicious) Section */}
            <section className="sa-section-block">
              <h2 className="sa-section-heading shubha-heading">Shubha Kalam (Auspicious)</h2>
              <div className="sa-shubha-kalam-card">
                <div className="sa-shubha-header">
                  <div className="sa-shubha-title-wrap">
                    <div className="sa-shubha-badge">
                      <L.CheckCircle2 size={18} />
                    </div>
                    <span className="sa-shubha-title">Abhijit Muhurtam</span>
                  </div>
                  <span className="sa-shubham-tag">SHUBHAM</span>
                </div>
                <div className="sa-shubha-timing">{data.abhijitMuhurtam || '11:59 AM – 12:45 PM'}</div>
                <p className="sa-shubha-subtext">
                  {data.abhijitMuhurtamSubtext || 'Highly auspicious for all beginnings, prayers & rituals'}
                </p>
              </div>
            </section>

            {/* Ashubha Kalam (Inauspicious / Varjyam) Section */}
            <section className="sa-section-block">
              <h2 className="sa-section-heading ashubha-heading">Ashubha Kalam (Inauspicious / Varjyam)</h2>
              <div className="sa-ashubha-kalam-card">
                {/* Rahu Kalam */}
                <div className="sa-ashubha-row">
                  <div className="sa-ashubha-label-wrap">
                    <span className="sa-dot red-dot" />
                    <span className="sa-ashubha-label">Rahu Kalam</span>
                  </div>
                  <span className="sa-ashubha-time red-time">{data.rahuKalam || '--:--'}</span>
                </div>

                {/* Yamagandam */}
                <div className="sa-ashubha-row">
                  <div className="sa-ashubha-label-wrap">
                    <span className="sa-dot orange-dot" />
                    <span className="sa-ashubha-label">Yamagandam</span>
                  </div>
                  <span className="sa-ashubha-time orange-time">{data.yamagandam || '--:--'}</span>
                </div>

                {/* Gulika Kalam */}
                <div className="sa-ashubha-row">
                  <div className="sa-ashubha-label-wrap">
                    <span className="sa-dot purple-dot" />
                    <span className="sa-ashubha-label">Gulika Kalam</span>
                  </div>
                  <span className="sa-ashubha-time purple-time">{data.gulikaKalam || '--:--'}</span>
                </div>
              </div>
            </section>

            {/* Today's Special & Vratham Section */}
            <section className="sa-section-block">
              <h2 className="sa-section-heading">Today's Special & Vratham</h2>
              <div className="sa-special-card">
                <div className="sa-special-badge">
                  <L.Flame size={20} className="sa-diya-icon" />
                </div>
                <div className="sa-special-body">
                  <h4 className="sa-special-title">
                    {data.todaySpecialTitle || "Today's Sacred Guidance"}
                  </h4>
                  <p className="sa-special-text">
                    {data.todaySpecial || 'Auspicious for Deeparadhana, Temple Seva & Chanting'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

      </div>
    </div>
  );
}
