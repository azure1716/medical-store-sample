import React, { useEffect, useState } from 'react';
import { STRINGS, pickLang } from './i18n.js';
import { TopBar } from './components/TopBar.jsx';
import { Hero } from './components/Hero.jsx';
import { LicenceSection } from './components/LicenceSection.jsx';
import { PharmacistSection } from './components/PharmacistSection.jsx';
import { MedicinesSection } from './components/MedicinesSection.jsx';
import { Footer } from './components/Footer.jsx';

function DirectoryPage({ shops }) {
  return (
    <main className="container directory-page">
      <div className="directory-hero">
        <span className="brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z" fill="currentColor" />
          </svg>
        </span>
        <p className="hero-badge" style={{ marginTop: '14px' }}>
          UP FSDA Public Disclosure · Order 01 Oct 2026 · FSDA/OC/2026-27/3208
        </p>
        <h1 className="directory-title">Pharmacy Directory</h1>
        <p className="directory-subtitle">
          Select a verified pharmacy disclosure page below to inspect drug licences, registered
          pharmacist details, and medicine availability.
        </p>
      </div>
      <div className="directory-grid">
        {shops.map((s) => (
          <a className="directory-card" href={`/${s.slug}/`} key={s.slug}>
            <div className="directory-card-top">
              <span className={`pill-badge ${s.mode === 'hospital' ? 'pill-badge--blue' : 'pill-badge--green'}`}>
                {s.mode === 'hospital' ? 'Hospital Pharmacy' : 'Retail Pharmacy'}
              </span>
              <span className="directory-arrow" aria-hidden="true">→</span>
            </div>
            <h2 className="directory-name">{pickLang(s.name, 'en')}</h2>
            <p className="directory-meta">/{s.slug}/</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function App({ initialShop = null, initialStock = null, directory = null }) {
  const [lang, setLang] = useState('en');
  const [shop, setShop] = useState(initialShop);
  const [notFound, setNotFound] = useState(false);

  const t = STRINGS[lang] || STRINGS.en;

  useEffect(() => {
    document.documentElement.lang = lang;
    if (shop) {
      document.title = `${pickLang(shop.name, lang)} — UP FSDA Public Disclosure`;
    } else if (directory) {
      document.title = 'UP FSDA Pharmacy Directory';
    }
  }, [lang, shop, directory]);

  // Client-side dev fallback when visiting /<slug>/ in `vite dev` without SSR data
  useEffect(() => {
    if (shop || directory) return;
    const match = window.location.pathname.match(/^\/([a-z0-9-]+)\/?$/i);
    if (!match) return;
    const slug = match[1];
    fetch(`/${slug}/shop.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => setShop(data))
      .catch(() => setNotFound(true));
  }, [shop, directory]);

  if (directory && !shop) {
    return <DirectoryPage shops={directory} />;
  }

  if (notFound) {
    return (
      <main className="container" style={{ paddingBlock: '64px' }}>
        <div className="state-box">
          <h1 className="state-title">{t.notFoundTitle}</h1>
          <p className="state-desc">{t.notFoundDesc}</p>
        </div>
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="container" style={{ paddingBlock: '64px' }}>
        <p className="section-meta">
          Run <code>npm run build</code> to pre-render all shops, or open{' '}
          <a href="/sharma-medical-hall/">/sharma-medical-hall/</a> or{' '}
          <a href="/avadh-hospital-pharmacy/">/avadh-hospital-pharmacy/</a> in dev mode.
        </p>
      </main>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>
      <TopBar shop={shop} lang={lang} onLangChange={setLang} t={t} />
      <main id="main-content">
        <Hero shop={shop} lang={lang} t={t} />
        <LicenceSection shop={shop} lang={lang} t={t} />
        <PharmacistSection shop={shop} lang={lang} t={t} />
        <MedicinesSection shop={shop} initialStock={initialStock} t={t} />
      </main>
      <Footer shop={shop} lang={lang} t={t} />
    </>
  );
}
