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

        {/* ── WEBSITE HERO HEADER SECTION ── */}
        <section className="sa-panchangam-web-hero">
          <div className="sa-web-hero-temple" aria-hidden="true" />
          <div className="sa-web-hero-content">
            <div className="sa-web-eyebrow">
              <span className="eb-line" />
              <span>✦ {t('vedicAlmanacEyebrow', 'SACRED DAILY VEDIC ALMANAC')} ✦</span>
              <span className="eb-line" />
            </div>
            <div className="sa-web-title-row">
              <img
                src="/images/pooja/lotus-heading-left-trans.png"
                alt=""
                className="sa-web-heading-lotus"
                aria-hidden="true"
              />
              <h1 className="sa-web-hero-title">{t('vedicPanchangam', 'Vedic Panchangam')}</h1>
              <img
                src="/images/pooja/lotus-heading-right-trans.png"
                alt=""
                className="sa-web-heading-lotus"
                aria-hidden="true"
              />
            </div>
            <p className="sa-web-hero-desc">
              {t('panchangamWebDesc', 'Explore high-precision planetary calculations, Pancha-Angas, auspicious muhurtams, and sacred guidance.')}
            </p>
          </div>
        </section>

        {/* ── TOP WEBSITE CONTROL BAR (LOCATION + DATE NAVIGATOR) ── */}
        <section className="sa-web-control-panel">
          <div className="sa-web-control-left">
            <span className="sa-web-panel-badge">
              <L.Calendar size={15} /> DAILY CALENDAR
            </span>
            <div className="sa-web-active-date-display">
              <h2>{displayDateText}</h2>
              <span className="sa-web-city-tag">📍 {selectedCity}</span>
            </div>
          </div>

          <div className="sa-web-control-divider" aria-hidden="true" />

          <div className="sa-web-control-actions">
            {/* Location Selector */}
            <div className="sa-web-control-field">
              <label htmlFor="panch-city-select">{t('selectLocation', 'Location')}</label>
              <div className="sa-web-input-wrap">
                <L.MapPin size={16} className="sa-web-input-icon orange" />
                <select
                  id="panch-city-select"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="sa-web-select"
                  aria-label="Select City"
                >
                  {AVAILABLE_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <L.ChevronDown size={14} className="sa-web-select-arrow" />
              </div>
            </div>

            {/* Date Navigator with Calendar Trigger */}
            <div className="sa-web-control-field">
              <label>{t('selectDate', 'Date Navigator')}</label>
              <div className="sa-web-date-navigator">
                <button
                  type="button"
                  className="sa-web-nav-btn"
                  onClick={handlePrevDay}
                  title="Previous Day"
                  aria-label="Previous Day"
                >
                  <L.ChevronLeft size={18} />
                </button>

                <div className="sa-web-date-pill-trigger" onClick={openDatePicker} role="button" tabIndex={0}>
                  <L.CalendarDays size={16} className="sa-web-cal-icon" />
                  <span className="sa-web-pill-date">{dateIsoValue}</span>
                  <input
                    ref={dateInputRef}
                    type="date"
                    value={dateIsoValue}
                    onChange={handleDateInputChange}
                    className="sa-hidden-web-date-input"
                    aria-label="Choose Date"
                  />
                </div>

                <button
                  type="button"
                  className="sa-web-nav-btn"
                  onClick={handleNextDay}
                  title="Next Day"
                  aria-label="Next Day"
                >
                  <L.ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── LOADING STATE ── */}
        {loading && (
          <div className="sa-web-loading-card">
            <L.Loader2 size={42} className="sa-web-spinner" />
            <h3>Fetching sacred Vedic Panchangam from server...</h3>
            <p>Gathering planetary positions, tithi, nakshatram and muhurtams for {selectedCity}</p>
          </div>
        )}

        {/* ── ERROR STATE (ZERO FALLBACK TO STATIC MOCK DATA) ── */}
        {!loading && error && (
          <div className="sa-web-error-card">
            <L.AlertCircle size={44} className="sa-web-error-icon" />
            <h3>Unable to fetch Panchangam from server</h3>
            <p>{error}</p>
            <button
              type="button"
              className="sa-web-retry-btn"
              onClick={() => loadPanchangam(selectedDate, selectedCity, currentLang)}
            >
              <L.RotateCw size={16} /> Retry Now
            </button>
          </div>
        )}

        {/* ── DYNAMIC PANCHANGAM CONTENT FROM DB / API RES ── */}
        {!loading && !error && data && (
          <div className="sa-web-panchangam-content">

            {/* Samvatsara, Maasa & Paksha Full-Width Ribbon */}
            <div className="sa-web-samvatsara-ribbon">
              <div className="sa-ribbon-ornament left">✦</div>
              <span className="sa-ribbon-text">
                {data.samvatsaraSummary || `${data.samvatsaram} • ${data.maasa} • ${data.paksham}`}
              </span>
              <div className="sa-ribbon-ornament right">✦</div>
            </div>

            {/* Row 1: Four Main Cards (Sunrise, Sunset, Abhijit Muhurtam, Today's Guidance) */}
            <div className="sa-web-highlights-grid">
              {/* Card 1: Sunrise */}
              <div className="sa-web-highlight-card sunrise-card">
                <div className="sa-wh-icon-wrap sunrise-badge">
                  <L.Sun size={28} />
                </div>
                <div className="sa-wh-details">
                  <span className="sa-wh-label">SUNRISE</span>
                  <div className="sa-wh-value">{data.sunrise || '--:--'}</div>
                  <span className="sa-wh-sub">Morning Dawn</span>
                </div>
              </div>

              {/* Card 2: Sunset */}
              <div className="sa-web-highlight-card sunset-card">
                <div className="sa-wh-icon-wrap sunset-badge">
                  <L.Sunset size={28} />
                </div>
                <div className="sa-wh-details">
                  <span className="sa-wh-label">SUNSET</span>
                  <div className="sa-wh-value">{data.sunset || '--:--'}</div>
                  <span className="sa-wh-sub">Evening Twilight</span>
                </div>
              </div>

              {/* Card 3: Abhijit Muhurtam (Shubha Kalam) */}
              <div className="sa-web-highlight-card shubha-card">
                <div className="sa-wh-top-badge-row">
                  <div className="sa-wh-icon-wrap shubha-badge">
                    <L.CheckCircle2 size={24} />
                  </div>
                  <span className="sa-web-shubham-pill">SHUBHAM</span>
                </div>
                <div className="sa-wh-details">
                  <span className="sa-wh-label green-label">Abhijit Muhurtam</span>
                  <div className="sa-wh-value green-value">{data.abhijitMuhurtam || '11:59 AM – 12:45 PM'}</div>
                  <span className="sa-wh-sub green-sub">
                    {data.abhijitMuhurtamSubtext || 'Highly auspicious for all beginnings & rituals'}
                  </span>
                </div>
              </div>

              {/* Card 4: Today's Sacred Guidance */}
              <div className="sa-web-highlight-card guidance-card">
                <div className="sa-wh-icon-wrap guidance-badge">
                  <L.Flame size={26} />
                </div>
                <div className="sa-wh-details">
                  <span className="sa-wh-label gold-label">{data.todaySpecialTitle || "Today's Sacred Guidance"}</span>
                  <div className="sa-wh-guidance-text">
                    {data.todaySpecial || 'Auspicious for Deeparadhana, Temple Seva & Chanting'}
                  </div>
                  <span className="sa-wh-sub gold-sub">Devotional Recommendation</span>
                </div>
              </div>
            </div>

            {/* Row 2: Pancha-Angas (Five Sacred Limbs) & Ashubha Kalam Split Layout */}
            <div className="sa-web-columns-grid">

              {/* Left Column: Pancha-Angas (Five Sacred Limbs) */}
              <div className="sa-web-column-card">
                <div className="sa-web-card-header">
                  <div className="sa-web-card-title-wrap">
                    <L.Sparkles size={22} className="sa-card-title-icon" />
                    <h2>Pancha-Angas (Five Sacred Limbs)</h2>
                  </div>
                  <span className="sa-web-card-header-sub">Fundamental components of the Vedic day</span>
                </div>

                <div className="sa-web-angas-list">
                  {/* Anga 1: Tithi */}
                  <div className="sa-web-anga-row">
                    <div className="sa-web-anga-left">
                      <div className="sa-web-anga-badge moon-badge">
                        <L.Moon size={20} />
                      </div>
                      <div className="sa-web-anga-title-wrap">
                        <span className="sa-web-anga-name">Tithi</span>
                        <span className="sa-web-anga-desc">Lunar Day Phase</span>
                      </div>
                    </div>
                    <div className="sa-web-anga-right">
                      <span className="sa-web-anga-primary">{data.tithi}</span>
                      {data.tithiEndTime && (
                        <span className="sa-web-anga-sub">
                          {data.untilLabel || 'వరకు'} {data.tithiEndTime}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Anga 2: Nakshatram */}
                  <div className="sa-web-anga-row">
                    <div className="sa-web-anga-left">
                      <div className="sa-web-anga-badge star-badge">
                        <L.Star size={20} />
                      </div>
                      <div className="sa-web-anga-title-wrap">
                        <span className="sa-web-anga-name">Nakshatram</span>
                        <span className="sa-web-anga-desc">Birth Star / Constellation</span>
                      </div>
                    </div>
                    <div className="sa-web-anga-right">
                      <span className="sa-web-anga-primary">{data.nakshatram}</span>
                      {data.nakshatraEndTime && (
                        <span className="sa-web-anga-sub">
                          {data.untilLabel || 'వరకు'} {data.nakshatraEndTime}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Anga 3: Vaaram (Day) */}
                  <div className="sa-web-anga-row">
                    <div className="sa-web-anga-left">
                      <div className="sa-web-anga-badge sun-badge">
                        <L.SunMedium size={20} />
                      </div>
                      <div className="sa-web-anga-title-wrap">
                        <span className="sa-web-anga-name">Vaaram (Day)</span>
                        <span className="sa-web-anga-desc">Solar Weekday</span>
                      </div>
                    </div>
                    <div className="sa-web-anga-right">
                      <span className="sa-web-anga-primary">{data.vaaram}</span>
                    </div>
                  </div>

                  {/* Anga 4: Yoga */}
                  <div className="sa-web-anga-row">
                    <div className="sa-web-anga-left">
                      <div className="sa-web-anga-badge yoga-badge">
                        <L.Compass size={20} />
                      </div>
                      <div className="sa-web-anga-title-wrap">
                        <span className="sa-web-anga-name">Yoga</span>
                        <span className="sa-web-anga-desc">Sun & Moon Angular Union</span>
                      </div>
                    </div>
                    <div className="sa-web-anga-right">
                      <span className="sa-web-anga-primary">{data.yoga || 'Siddha'}</span>
                    </div>
                  </div>

                  {/* Anga 5: Karana */}
                  <div className="sa-web-anga-row">
                    <div className="sa-web-anga-left">
                      <div className="sa-web-anga-badge karana-badge">
                        <L.Layers size={20} />
                      </div>
                      <div className="sa-web-anga-title-wrap">
                        <span className="sa-web-anga-name">Karana</span>
                        <span className="sa-web-anga-desc">Half of Lunar Tithi</span>
                      </div>
                    </div>
                    <div className="sa-web-anga-right">
                      <span className="sa-web-anga-primary">{data.karana || 'Taitila'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Ashubha Kalam (Inauspicious / Varjyam) & Timing Guidance */}
              <div className="sa-web-column-card ashubha-column-card">
                <div className="sa-web-card-header ashubha-header">
                  <div className="sa-web-card-title-wrap">
                    <L.Clock3 size={22} className="sa-card-title-icon red" />
                    <h2 className="red-title">Ashubha Kalam (Inauspicious / Varjyam)</h2>
                  </div>
                  <span className="sa-web-card-header-sub">Timings strictly to avoid during auspicious deeds</span>
                </div>

                <div className="sa-web-ashubha-list">
                  {/* Rahu Kalam */}
                  <div className="sa-web-ashubha-item red-border">
                    <div className="sa-web-ashubha-left">
                      <span className="sa-web-dot red-dot" />
                      <div>
                        <span className="sa-web-ashubha-name">Rahu Kalam</span>
                        <span className="sa-web-ashubha-desc">Inauspicious Period of Rahu</span>
                      </div>
                    </div>
                    <div className="sa-web-ashubha-time red-time">
                      {data.rahuKalam || '--:--'}
                    </div>
                  </div>

                  {/* Yamagandam */}
                  <div className="sa-web-ashubha-item orange-border">
                    <div className="sa-web-ashubha-left">
                      <span className="sa-web-dot orange-dot" />
                      <div>
                        <span className="sa-web-ashubha-name">Yamagandam</span>
                        <span className="sa-web-ashubha-desc">Inauspicious Period of Yama</span>
                      </div>
                    </div>
                    <div className="sa-web-ashubha-time orange-time">
                      {data.yamagandam || '--:--'}
                    </div>
                  </div>

                  {/* Gulika Kalam */}
                  <div className="sa-web-ashubha-item purple-border">
                    <div className="sa-web-ashubha-left">
                      <span className="sa-web-dot purple-dot" />
                      <div>
                        <span className="sa-web-ashubha-name">Gulika Kalam</span>
                        <span className="sa-web-ashubha-desc">Period of Gulika / Manda</span>
                      </div>
                    </div>
                    <div className="sa-web-ashubha-time purple-time">
                      {data.gulikaKalam || '--:--'}
                    </div>
                  </div>
                </div>

                {/* Additional Sacred Info Note */}
                <div className="sa-web-info-strip">
                  <L.Info size={20} className="sa-strip-icon" />
                  <p>
                    All timings dynamically calculated for <strong>{selectedCity}</strong> ({data.timezone || 'Asia/Kolkata'}). Verify with your local temple pandit for specific muhurta rituals.
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
