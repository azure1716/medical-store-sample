import React from 'react';
import { pickLang } from '../i18n.js';
import { useSectionReveal } from '../hooks/useSectionReveal.js';

export function LicenceSection({ shop, lang, t }) {
  const [ref, visible] = useSectionReveal();

  return (
    <section
      id="licence"
      ref={ref}
      className={`section${visible ? ' is-visible' : ''}`}
      aria-labelledby="heading-licence"
    >
      <div className="container">
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <span className="section-icon section-icon--green" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <div>
                <h2 id="heading-licence" className="section-heading">
                  {t.sec01Heading}
                </h2>
                <p className="section-meta">{t.rxHeaderTitle}</p>
              </div>
            </div>
            <span className="pill-badge pill-badge--green">{t.rxAuthority}</span>
          </div>

          <div className="licence-grid">
            {shop.licences.map((lic) => (
              <div className="licence-card" key={lic.number}>
                <div className="licence-card-top">
                  <span className="field-label">{pickLang(lic.form, lang)}</span>
                  <span className="validity-pill">
                    {t.validUpto}: {lic.validUpto}
                  </span>
                </div>
                <p className="licence-number">{lic.number}</p>
              </div>
            ))}
          </div>

          <div className="holder-grid">
            <div className="info-box">
              <span className="field-label">{t.licenceHolder}</span>
              <p className="info-value">{pickLang(shop.licenceHolder.name, lang)}</p>
            </div>
            <div className="info-box">
              <span className="field-label">{t.premisesAddress}</span>
              <p className="info-text">
                {pickLang(shop.licenceHolder.address || shop.address, lang)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
