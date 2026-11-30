import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import * as L from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { SUBCATEGORY_TYPES } from './subcategoryTypesData';
import DevotionalAppDownloadModal from './DevotionalAppDownloadModal';
import './poojaListing.css';
import './devotionalCleanList.css';

const Icon = ({ name = 'Sparkles', size = 20, ...props }) => {
  const Component = L[name] || L.Sparkles;
  return <Component size={size} strokeWidth={1.9} {...props} />;
};

export default function SubcategoryTypesPage() {
  const { currentLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const subcatId = searchParams.get('subcat') || searchParams.get('id') || 'ayyappa-pooja';
  const categoryParam = searchParams.get('category') || 'pooja';
  const godParam = searchParams.get('god') || 'all';

  const typeConfig = SUBCATEGORY_TYPES[subcatId] || SUBCATEGORY_TYPES['ayyappa-pooja'];
  const typesList = typeConfig?.types || [];

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [activeModalType, setActiveModalType] = useState(null);

  // Filter types based on search
  const filteredTypes = useMemo(() => {
    let list = typesList;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          (t.teluguTitle && t.teluguTitle.toLowerCase().includes(q))
      );
    }
    if (filter !== 'All') {
      list = list.filter((t) => t.badge === filter);
    }
    return list;
  }, [typesList, search, filter]);

  // Back URL mapping
  const backUrl = categoryParam === 'songs' ? '/songs' : categoryParam === 'stotras' ? '/stotras' : categoryParam === 'slokas' ? '/slokas' : '/subcategories';
  const backLabel = categoryParam === 'songs' ? 'Bhajans & Songs' : categoryParam === 'stotras' ? 'Stotras & Chants' : categoryParam === 'slokas' ? 'Daily Slokas' : 'Pooja Vidhanam';

  return (
    <main className="sa-pooja-page">
      {/* Devotional Watermark Background */}
      <div className="sa-pooja-bg-watermark" aria-hidden="true">
        <img
          src="/images/ayyappa-tiger-gold-bg.png"
          alt=""
          className="sa-pooja-bg-watermark-img"
        />
      </div>

      <div className="sa-pooja-page__content">
        {/* Navigation Breadcrumb & Back Action */}
        <div className="sa-types-nav-bar" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="sa-types-back-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#ffffff',
              border: '1.2px solid #ecd8af',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#123d30',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(18, 61, 48, 0.06)',
              transition: 'all 0.2s ease',
            }}
          >
            <Icon name="ArrowLeft" size={15} />
            <span>Back to {backLabel}</span>
          </button>
        </div>

        {/* Heading Header Group */}
        <header className="sa-pooja-header-wrap">
          <div className="sa-pooja-header-center">
            <div className="sa-pooja-title-row">
              <img
                src="/images/pooja/lotus-heading-left-trans.png"
                alt=""
                className="sa-pooja-heading-lotus"
                aria-hidden="true"
              />
              <h1 className="sa-pooja-title">{typeConfig?.parentTitle} Types</h1>
              <img
                src="/images/pooja/lotus-heading-right-trans.png"
                alt=""
                className="sa-pooja-heading-lotus"
                aria-hidden="true"
              />
            </div>
            <p className="sa-pooja-subtitle">{typeConfig?.subtitle}</p>
          </div>

          <div className="sa-pooja-badge-wrap">
            <span className="sa-pooja-guides-badge">
              {filteredTypes.length} Types Available
            </span>
          </div>
        </header>

        {/* Main Card Frame with 4-Cards Grid of Types */}
        <section className="sa-pooja-card-frame">
          <div className="sa-pooja-inner-board">
            {/* Top Toolbar: Search */}
            <div className="sa-pooja-toolbar" style={{ marginBottom: '22px' }}>
              <div className="sa-pooja-search-box">
                <Icon
                  name="Search"
                  size={18}
                  className="sa-pooja-search-icon"
                />
                <input
                  type="text"
                  placeholder={`Search ${typeConfig?.parentTitle} types...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search types"
                />
                {search && (
                  <button
                    type="button"
                    className="sa-pooja-clear-btn"
                    onClick={() => setSearch('')}
                  >
                    <Icon name="X" size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Informational Strip */}
            <div className="sa-pooja-info-strip" style={{ marginBottom: '24px' }}>
              <div className="sa-pooja-info-left">
                <span className="sa-pooja-info-icon">❀</span>
                <span>Select any sacred type below to explore step-by-step procedures, mantras and sacred materials.</span>
              </div>
              <div className="sa-pooja-info-right">
                <Icon name="Layers" size={15} className="sa-pooja-info-icon" />
                <span>Includes: procedure, sankalpam, audio & mantrā</span>
              </div>
            </div>

            {/* 4 Cards Per Row Grid of Types */}
            <div className="sa-subcat-grid sa-pooja-clean-list">
              {filteredTypes.map((type) => (
                <Link
                  key={type.id}
                  to={`/subcategory-detail?id=${type.id}&parentId=${subcatId}&god=${typeConfig.deityId}&category=${typeConfig.category}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveModalType({
                      ...type,
                      deityName: typeConfig.deityName,
                    });
                  }}
                  className="sa-subcat-card sa-pooja-list-item"
                >
                  {/* Top Image Banner with Deity and Category Badges */}
                  <div className="sa-subcat-card-media">
                    <img
                      src={type.image || '/images/pooja/card-banner-ayyappa-hd.png'}
                      alt={type.title}
                      loading="lazy"
                      className="sa-subcat-card-img"
                      onError={(e) => {
                        e.target.src = '/images/hero-deity.jpg';
                      }}
                    />
                    <div className="sa-subcat-card-gradient" />

                    {/* Deity Pill */}
                    {typeConfig.deityName && (
                      <span className="sa-subcat-deity-pill">
                        <span className="sa-subcat-deity-dot">🕉️</span>
                        <span>{typeConfig.deityName}</span>
                      </span>
                    )}

                    {/* Badge */}
                    {type.badge && (
                      <span className={`sa-subcat-badge ${type.badgeClass || ''}`}>
                        {type.badge}
                      </span>
                    )}
                  </div>

                  {/* Card Content: Title, Description & Footer */}
                  <div className="sa-subcat-card-content">
                    <h3 className="sa-subcat-card-title">{type.title}</h3>
                    <p className="sa-subcat-card-desc">{type.desc}</p>

                    {/* Card Footer: Duration & View Details CTA */}
                    <div className="sa-subcat-card-footer">
                      <div className="sa-subcat-card-time">
                        <Icon name="Clock" size={13} className="sa-subcat-time-icon" />
                        <span>{type.duration}</span>
                      </div>

                      <span className="sa-subcat-card-cta">
                        <span>View Details</span>
                        <Icon name="ArrowRight" size={13} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}

              {filteredTypes.length === 0 && (
                <div className="sa-pooja-empty-filter">
                  <span className="empty-icon">🕉️</span>
                  <h3>No types found matching "{search}"</h3>
                  <p>Try clearing your search keyword.</p>
                  <button
                    type="button"
                    className="btn-reset-filters"
                    onClick={() => setSearch('')}
                  >
                    View All Types
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Dynamic Industry-Level App Download Modal */}
      <DevotionalAppDownloadModal
        isOpen={Boolean(activeModalType)}
        onClose={() => setActiveModalType(null)}
        item={activeModalType}
      />
    </main>
  );
}
