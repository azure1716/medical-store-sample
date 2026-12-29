import React from 'react';
import { pickLang } from '../i18n.js';

export function Hero({ shop, lang, t }) {
  const isHospital = shop.mode === 'hospital';
  const licenceCount = shop.licences?.length || 0;

  return (
    <section id="top" className="hero" aria-labelledby="shop-heading">
      <div className="container">
        <div className="hero-card">
          <div className="hero-bg-cross" aria-hidden="true">
            <svg width="260" height="260" viewBox="0 0 24 24" fill="none">
              <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" fill="currentColor" />
            </svg>
          </div>

          <div className="hero-content">
            <div className="hero-badges hero-stagger hero-stagger-1">
              <span className="hero-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                {t.regulatoryKicker}
              </span>
              {isHospital && (
                <span className="hero-badge hero-badge--hospital">
                  {t.hospitalModeFlag}
                </span>
              )}
            </div>

            <h1 id="shop-heading" className="hero-title hero-stagger hero-stagger-2">
              {pickLang(shop.name, lang)}
            </h1>

            <address className="hero-address hero-stagger hero-stagger-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{pickLang(shop.address, lang)}</span>
            </address>

            <p className="hero-hours hero-stagger hero-stagger-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{pickLang(shop.timings, lang)}</span>
            </p>

            <div className="hero-actions hero-stagger hero-stagger-4">
              <a href={`tel:${shop.phoneRaw}`} className="btn btn-hero-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{t.callShop}</span>
                <span className="btn-phone-num">{shop.phoneDisplay}</span>
              </a>
              <a
                href={shop.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-hero-secondary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                {t.directions}
              </a>
            </div>
          </div>
        </div>

        <div className="quick-stats" aria-label="Pharmacy highlights">
          <a href="#licence" className="stat-card">
            <span className="stat-icon stat-icon--green" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <path d="m9 15 2 2 4-4" />
              </svg>
            </span>
            <span className="stat-body">
              <span className="stat-label">{t.sec01Heading}</span>
              <span className="stat-value">
                {licenceCount} {lang === 'hi' ? 'सक्रिय लाइसेंस' : 'Active Licence(s)'}
              </span>
            </span>
          </a>

          <a href="#pharmacist" className="stat-card">
            <span className="stat-icon stat-icon--blue" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="16 11 18 13 22 9" />
              </svg>
            </span>
            <span className="stat-body">
              <span className="stat-label">{t.sec02Heading}</span>
              <span className="stat-value">{pickLang(shop.pharmacist?.name, lang)}</span>
            </span>
          </a>

          <a href="#medicines" className="stat-card">
            <span className="stat-icon stat-icon--teal" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <span className="stat-body">
              <span className="stat-label">{t.sec03Heading}</span>
              <span className="stat-value">
                {lang === 'hi' ? 'स्टॉक व मूल्य देखें →' : 'Search Stock & Prices →'}
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
