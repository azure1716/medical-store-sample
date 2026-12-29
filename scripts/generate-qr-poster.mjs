#!/usr/bin/env node
/**
 * Generates printable A5 (148mm x 210mm) QR posters for every shop in ./shops/
 * Output: ./posters/<slug>-a5-poster.html
 *
 * Open any poster HTML in Chrome/Edge/Safari and Print -> Paper size: A5,
 * Margins: None, Scale: 100% (or Save as PDF).
 * QR code physical size is fixed at 56mm x 56mm (exceeds 4cm minimum).
 *
 * Usage:
 *   BASE_URL=https://uppharmacy.pages.dev npm run qr:generate
 */
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const ROOT = process.cwd();
const SHOPS_DIR = path.join(ROOT, 'shops');
const POSTERS_DIR = path.join(ROOT, 'posters');
const DEFAULT_BASE_URL = 'https://example-up-pharmacy.pages.dev';
const BASE_URL = (process.env.BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');

if (BASE_URL === DEFAULT_BASE_URL) {
  console.warn(
    '[qr-poster] WARNING: Using placeholder BASE_URL. Set BASE_URL=https://your-real-domain before printing posters for counter display.'
  );
}

fs.mkdirSync(POSTERS_DIR, { recursive: true });

const shopDirs = fs
  .readdirSync(SHOPS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const slug of shopDirs) {
  const shopPath = path.join(SHOPS_DIR, slug, 'shop.json');
  if (!fs.existsSync(shopPath)) continue;

  const shop = JSON.parse(fs.readFileSync(shopPath, 'utf-8'));
  const shopUrl = `${BASE_URL}/${slug}/`;

  const qrSvg = await QRCode.toString(shopUrl, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  const shopNameEn = shop.name.en || shop.name;
  const shopNameHi = shop.name.hi || '';
  const licencesLine = (shop.licences || []).map((l) => l.number).join(' · ');

  const posterHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>A5 QR Poster — ${shopNameEn}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=Noto+Sans+Devanagari:wght@500;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A5 portrait;
      margin: 0;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #E2E8F0;
      display: flex;
      justify-content: center;
      padding: 16px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      color: #0F172A;
    }
    .sheet {
      width: 148mm;
      height: 210mm;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      border-radius: 0;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.14);
    }
    .hero-band {
      background: linear-gradient(135deg, #0A5E43 0%, #0F766E 100%);
      color: #FFFFFF;
      padding: 10mm 12mm 9mm;
    }
    .kicker {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.9);
      margin-bottom: 5mm;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 4mm;
    }
    .cross-badge {
      width: 11mm;
      height: 11mm;
      border-radius: 3mm;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .shop-en {
      font-size: 20pt;
      line-height: 1.12;
      margin: 0;
      font-weight: 800;
    }
    .shop-hi {
      font-family: 'Noto Sans Devanagari', sans-serif;
      font-size: 11pt;
      font-weight: 600;
      margin: 1.5mm 0 0;
      color: rgba(255, 255, 255, 0.92);
    }
    .body {
      padding: 8mm 12mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 5mm;
    }
    .scan-title {
      font-size: 14pt;
      font-weight: 800;
      color: #0B6E4F;
      margin: 0;
    }
    .scan-sub {
      font-size: 9pt;
      line-height: 1.45;
      color: #334155;
      margin: 0;
      max-width: 108mm;
    }
    .scan-hi {
      font-family: 'Noto Sans Devanagari', sans-serif;
      font-size: 9pt;
      color: #475569;
      margin: 0;
    }
    /* Guaranteed >= 4cm physical QR size (56mm x 56mm) */
    .qr-box {
      width: 56mm;
      height: 56mm;
      padding: 3mm;
      background: #FFFFFF;
      border: 0.7mm solid #0B6E4F;
      border-radius: 4mm;
      box-shadow: 0 2mm 6mm rgba(11, 110, 79, 0.12);
    }
    .qr-box svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .url-box {
      width: 100%;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 8pt;
      font-weight: 600;
      word-break: break-all;
      color: #0F172A;
      background: #F1F5F9;
      border: 0.4mm solid #CBD5E1;
      border-radius: 2.5mm;
      padding: 2.5mm 3mm;
    }
    .foot {
      padding: 4mm 12mm 6mm;
      background: #F8FAFC;
      border-top: 0.4mm solid #E2E8F0;
      font-size: 6.8pt;
      color: #64748B;
      display: flex;
      justify-content: space-between;
      gap: 4mm;
    }
    .foot-lic {
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 600;
      color: #334155;
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .sheet { box-shadow: none; }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <div class="hero-band">
      <div class="kicker">
        <span>UP FSDA Public Disclosure</span>
        <span>FSDA/OC/2026-27/3208</span>
      </div>
      <div class="brand-row">
        <div class="cross-badge">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z" fill="#FFFFFF" />
          </svg>
        </div>
        <div>
          <h1 class="shop-en">${shopNameEn}</h1>
          ${shopNameHi ? `<p class="shop-hi">${shopNameHi}</p>` : ''}
        </div>
      </div>
    </div>

    <div class="body">
      <h2 class="scan-title">Scan QR Code at Counter</h2>
      <div class="qr-box" aria-label="QR code for ${shopUrl}">
        ${qrSvg}
      </div>
      <p class="scan-sub">View drug licences, registered pharmacist details, and updated medicine availability &amp; pricing.</p>
      <p class="scan-hi">दवा लाइसेंस, पंजीकृत फार्मासिस्ट और उपलब्ध दवाइयों की सूची देखने के लिए स्कैन करें।</p>
      <div class="url-box">${shopUrl}</div>
    </div>

    <div class="foot">
      <span class="foot-lic">${licencesLine}</span>
      <span>Information only. No online sale.</span>
    </div>
  </main>
</body>
</html>`;

  const outFile = path.join(POSTERS_DIR, `${slug}-a5-poster.html`);
  fs.writeFileSync(outFile, posterHtml, 'utf-8');
  console.log(`[qr-poster] Generated ${path.relative(ROOT, outFile)} (${shopUrl})`);
}
