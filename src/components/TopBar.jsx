import React from 'react';
import { pickLang } from '../i18n.js';

export function TopBar({ shop, lang, onLangChange, t }) {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <a href="#top" className="topbar-brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="topbar-title-wrap">
            <span className="topbar-name">{pickLang(shop.shortName || shop.name, lang)}</span>
            <span className="topbar-sub">
              {shop.mode === 'hospital' ? t.hospitalModeFlag : t.rxAuthority}
            </span>
          </span>
          {shop.isSample && <span className="sample-tag">{t.sampleBadge}</span>}
        </a>

        <nav className="topbar-nav" aria-label="Page sections">
          <a href="#licence" className="nav-link">{t.sec01Heading}</a>
          <a href="#pharmacist" className="nav-link">{t.sec02Heading}</a>
          <a href="#medicines" className="nav-link">{t.sec03Heading}</a>
        </nav>

        <div className="lang-switch" role="group" aria-label="Language switch">
          <button
            type="button"
            className="lang-btn"
            aria-pressed={lang === 'en'}
            onClick={() => onLangChange('en')}
          >
            EN
          </button>
          <button
            type="button"
            className="lang-btn"
            aria-pressed={lang === 'hi'}
            onClick={() => onLangChange('hi')}
          >
            हिं
          </button>
        </div>
      </div>
    </header>
  );
}
