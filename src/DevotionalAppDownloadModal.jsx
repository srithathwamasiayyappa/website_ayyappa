import React, { useEffect } from 'react';
import * as L from 'lucide-react';
import './devotionalAppModal.css';

const Icon = ({ name = 'Sparkles', size = 20, ...props }) => {
  const Component = L[name] || L.Sparkles;
  return <Component size={size} strokeWidth={1.9} {...props} />;
};

export default function DevotionalAppDownloadModal({
  isOpen,
  onClose,
  item,
  playStoreUrl = 'https://play.google.com/store/apps/details?id=com.saranamayyappa.app',
  appStoreUrl = 'https://apps.apple.com/app/saranam-ayyappa/id123456789',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = item?.title || 'Sacred Devotional Guide';
  const deityName = item?.deityName || 'Lord Ayyappa';
  const image = item?.image || '/images/saranam-ayyappa-official-emblem.jpg';

  const handleStoreClick = (platform, url) => {
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (_) {
      window.location.href = url;
    }
  };

  return (
    <div
      className="sa-app-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sa-modal-guide-title"
    >
      <div className="sa-app-modal-card">
        {/* Close Button */}
        <button
          type="button"
          className="sa-app-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <Icon name="X" size={17} />
        </button>

        {/* Hero Header with Item Context */}
        <div className="sa-app-modal-hero">
          <div className="sa-app-modal-thumb-wrap">
            <img
              src={image}
              alt={title}
              className="sa-app-modal-thumb"
              onError={(e) => {
                e.target.src = '/images/saranam-ayyappa-official-emblem.jpg';
              }}
            />
          </div>

          <div className="sa-app-modal-hero-info">
            <div className="sa-app-modal-eyebrow">
              <span>✨</span>
              <span>Available in Saranam Ayyappa App</span>
            </div>
            <h3 id="sa-modal-guide-title" className="sa-app-modal-title">
              {title}
            </h3>
            {deityName && (
              <span className="sa-app-modal-deity-pill">
                <span>🕉️</span>
                <span>{deityName}</span>
              </span>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="sa-app-modal-body">
          <p className="sa-app-modal-lead">
            To view the complete step-by-step procedure, sacred mantras with audio chants, required materials checklist, and auspicious timings for <strong>{title}</strong>, please download our official mobile application.
          </p>

          {/* Feature Highlights Grid */}
          <div className="sa-app-modal-features">
            <div className="sa-app-feature-item">
              <span className="sa-app-feature-icon">📿</span>
              <span>Full Procedure & Chants</span>
            </div>
            <div className="sa-app-feature-item">
              <span className="sa-app-feature-icon">🔔</span>
              <span>Audio with Sync Lyrics</span>
            </div>
            <div className="sa-app-feature-item">
              <span className="sa-app-feature-icon">📜</span>
              <span>Materials Checklist</span>
            </div>
            <div className="sa-app-feature-item">
              <span className="sa-app-feature-icon">🛕</span>
              <span>Offline Deeksha Mode</span>
            </div>
          </div>

          {/* App Store Download Buttons */}
          <div className="sa-app-modal-store-row">
            {/* Google Play Store Badge */}
            <button
              type="button"
              className="sa-app-store-btn"
              onClick={() => handleStoreClick('Google Play', playStoreUrl)}
              aria-label="Get it on Google Play"
            >
              <svg width="22" height="24" viewBox="0 0 512 512">
                <path d="M325.3 234.3L104.6 13l280 280-59.3-58.7z" fill="#00E676" />
                <path d="M47 36.1C47 23.3 54.4 11.7 66.2 6.5c11.8-5.1 25.6-3.2 35.6 4.9L325.3 234.3 104.6 455.1c-10 8.1-23.8 10-35.6 4.9C54.4 454.8 47 443.2 47 430.4V36.1z" fill="#00B0FF" />
                <path d="M325.3 277.7l-220.7 221c10 8.1 23.8 10 35.6 4.9L408.4 345l-83.1-67.3z" fill="#FF3D00" />
                <path d="M433.8 247.9c0-17.6-9.7-33.8-25.2-42.7L104.6 13 325.3 234.3l82.2 47.1c4-3 7.1-6.8 9.6-11.1 11.1-6.4 16.7-14.8 16.7-22.4z" fill="#FFC400" />
              </svg>
              <div className="sa-app-store-text">
                <small>GET IT ON</small>
                <strong>Google Play</strong>
              </div>
            </button>

            {/* Apple App Store Badge */}
            <button
              type="button"
              className="sa-app-store-btn"
              onClick={() => handleStoreClick('App Store', appStoreUrl)}
              aria-label="Download on the App Store"
            >
              <svg width="20" height="24" viewBox="0 0 170 170" fill="currentColor">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.37-2.73-7.24-7.39-11.6-13.98-6.19-9.37-11.05-20.2-14.58-32.48-3.53-12.28-5.3-23.77-5.3-34.46 0-14.34 3.73-26.17 11.19-35.49 7.46-9.33 16.71-14.07 27.76-14.23 4.8 0 10.37 1.34 16.71 4.02 6.34 2.68 10.39 4.07 12.14 4.18 1.48-.11 5.75-1.55 12.82-4.34 7.07-2.79 12.85-4.04 17.34-3.76 13.06.66 23.32 5.56 30.78 14.7-11.45 6.94-17.06 16.5-16.83 28.69.23 9.49 3.86 17.51 10.9 24.08 7.04 6.57 15.34 10.22 24.9 10.95-1.92 6.07-4.22 12.33-6.9 18.77zm-38.31-105.74c0-7.25 2.61-14.02 7.84-20.31 5.23-6.29 11.69-10.42 19.38-12.39.22 1.48.33 2.85.33 4.1 0 7.37-2.82 14.41-8.46 21.11-5.64 6.7-12.44 10.74-20.4 12.13-.33-1.63-.5-3.08-.5-4.35z" />
              </svg>
              <div className="sa-app-store-text">
                <small>Download on</small>
                <strong>App Store</strong>
              </div>
            </button>
          </div>

          {/* Secondary Dismiss Action */}
          <div className="sa-app-modal-secondary">
            <button
              type="button"
              className="sa-app-modal-dismiss-btn"
              onClick={onClose}
            >
              Continue browsing website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
