import React from 'react';
import { pickLang } from '../i18n.js';

export function Footer({ shop, lang, t }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-brand-row">
              <span className="brand-mark brand-mark--sm" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z" fill="currentColor" />
                </svg>
              </span>
              <strong>{pickLang(shop.name, lang)}</strong>
            </div>
            <p className="footer-notice">{t.footerNotice}</p>
            <p className="footer-sub">{t.footerSub}</p>
          </div>
          <div>
            <p className="footer-label">{t.footerTimings}</p>
            <p className="footer-value">{pickLang(shop.timings, lang)}</p>
          </div>
          <div>
            <p className="footer-label">{t.footerPhone}</p>
            <p className="footer-value">
              <a href={`tel:${shop.phoneRaw}`} className="footer-phone-link">
                {shop.phoneDisplay}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
