import React from 'react';
import { pickLang } from '../i18n.js';
import { useSectionReveal } from '../hooks/useSectionReveal.js';

export function PharmacistSection({ shop, lang, t }) {
  const [ref, visible] = useSectionReveal();
  const { pharmacist } = shop;
  const photoSrc = `/${shop.slug}/${pharmacist.photo}`;

  return (
    <section
      id="pharmacist"
      ref={ref}
      className={`section${visible ? ' is-visible' : ''}`}
      aria-labelledby="heading-pharmacist"
    >
      <div className="container">
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <span className="section-icon section-icon--blue" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              </span>
              <div>
                <h2 id="heading-pharmacist" className="section-heading">
                  {t.sec02Heading}
                </h2>
                <p className="section-meta">{t.idCardTitle}</p>
              </div>
            </div>
            <span className="pill-badge pill-badge--blue">{t.sec02Meta}</span>
          </div>

          <article className="pharmacist-card">
            <div className="pharmacist-photo-wrap">
              <img
                src={photoSrc}
                alt={pickLang(pharmacist.name, lang)}
                width="320"
                height="400"
                loading="lazy"
                decoding="async"
                className="pharmacist-photo"
              />
            </div>

            <div className="pharmacist-body">
              <div className="pharmacist-head">
                <h3 className="pharmacist-name">{pickLang(pharmacist.name, lang)}</h3>
                <span className="pill-badge pill-badge--green">
                  ✓ {t.idCardTitle}
                </span>
              </div>

              <div className="pharmacist-grid">
                <div className="info-box">
                  <span className="field-label">{t.regNumber}</span>
                  <p className="info-mono">{pharmacist.registrationNumber}</p>
                </div>
                <div className="info-box">
                  <span className="field-label">{t.qualification}</span>
                  <p className="info-value">{pickLang(pharmacist.qualification, lang)}</p>
                </div>
                <div className="info-box">
                  <span className="field-label">{t.regValidUpto}</span>
                  <p className="info-value">{pharmacist.validUpto}</p>
                </div>
                <div className="info-box">
                  <span className="field-label">{t.dutyHours}</span>
                  <p className="info-value">
                    {pickLang(pharmacist.dutyHours || shop.timings, lang)}
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
