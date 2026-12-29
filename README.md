# UP FSDA Pharmacy Disclosure Template ("The Modern Dispensing Label")

A static, pre-rendered React + Vite website template built for pharmacies in Uttar Pradesh to publish mandatory public disclosures under the **UP FSDA Order of 1 October 2026**.

## Design & Architecture Highlights
- **Art Direction**: Warm archival paper (`#F3EFE6`), pine-charcoal ink (`#16211D`), deep apothecary green (`#0F4D3A`), and sparing vermilion (`#E4572E`). Typography pairs *Instrument Serif*, *IBM Plex Sans*, *IBM Plex Mono*, and *Noto Devanagari*.
- **Zero Backend / Free Cloudflare Pages Hosting**: Every pharmacy lives at `/<shopname>/` with pre-rendered static HTML, `shop.json`, compressed pharmacist photo, and `stock.json`.
- **Retail vs. Hospital Mode**:
  - **Retail Mode** (`/sharma-medical-hall/`): Displays Brand Name, Generic Name, Pack, MRP, and Stock status in words (`In stock` / `Out of stock`). Purchase prices (`PTR`, `PTC`, `purchase_price`) are strictly stripped by the converter and pre-renderer.
  - **Hospital Mode** (`/avadh-hospital-pharmacy/`): Displays Manufacturer, Brand Name, Generic Name, Pack, MRP, PTR, and PTC in stacked rows on phones (never sideways-scrolling tables).
- **Fast on 5,000+ Medicines**: Pre-indexed search, `useDeferredValue`, and incremental 60-row IntersectionObserver chunking keep DOM nodes minimal on budget Android phones.

## Quick Start

```bash
npm install
npm run dev
```

In development, open:
- Retail sample: `http://localhost:5173/sharma-medical-hall/`
- Hospital sample: `http://localhost:5173/avadh-hospital-pharmacy/`

## Weekly Stock Update Workflow

1. Drop each pharmacy's weekly Excel (`.xlsx`) or CSV (`.csv`) file into `inbox/` named after its folder slug (e.g. `inbox/sharma-medical-hall.xlsx`).
2. Run the converter:
   ```bash
   npm run stock:convert
   ```
   To test with the included sample CSVs (which also include disallowed columns and an intentional bad row):
   ```bash
   node scripts/convert-stock.mjs --inbox ./inbox-samples
   ```
3. Build & pre-render all shop pages:
   ```bash
   npm run build
   ```
4. Deploy the `dist/` folder to **Cloudflare Pages** (Connect Git repo → Build command: `npm run build`, Output directory: `dist`).

## Printable A5 QR Posters

Generate printable A5 (`148mm × 210mm`) posters with a `56mm × 56mm` QR code (exceeding the 4 cm minimum):

```bash
BASE_URL=https://your-domain.pages.dev npm run qr:generate
```

Open any file in `posters/<slug>-a5-poster.html` in a browser and print at **Paper size: A5, Scale: 100%, Margins: None**.

## Adding a New Pharmacy

1. Duplicate `shops/sharma-medical-hall/` to `shops/<new-slug>/`.
2. Edit `shops/<new-slug>/shop.json` with real licence numbers, set `"isSample": false`, and set `"mode": "retail"` or `"hospital"`.
3. Replace `pharmacist.svg` with a compressed portrait (`pharmacist.webp`, ~320×400px, <30 KB) and update `"photo": "pharmacist.webp"` in `shop.json`.
4. Place `inbox/<new-slug>.xlsx`, run `npm run stock:convert`, then `npm run build`.
