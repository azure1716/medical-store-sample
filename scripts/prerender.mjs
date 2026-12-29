import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const SHOPS_DIR = path.join(ROOT, 'shops');
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-server.js');

const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf-8');
const { renderShop, renderDirectory } = await import(pathToFileURL(SSR_ENTRY).href);

function safeJsonScript(varName, data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script>window.${varName}=${json};</script>`;
}

const shopDirs = fs
  .readdirSync(SHOPS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const directory = [];

for (const slug of shopDirs) {
  const shopPath = path.join(SHOPS_DIR, slug, 'shop.json');
  if (!fs.existsSync(shopPath)) continue;

  const shop = JSON.parse(fs.readFileSync(shopPath, 'utf-8'));
  const stockPath = path.join(SHOPS_DIR, slug, 'stock.json');
  let stock = null;
  if (fs.existsSync(stockPath)) {
    stock = JSON.parse(fs.readFileSync(stockPath, 'utf-8'));
    // Safety net: ensure retail mode NEVER emits purchase prices in public files
    if (shop.mode !== 'hospital' && Array.isArray(stock.items)) {
      stock.items = stock.items.map(({ brand_name, generic_name, pack_size, mrp, in_stock }) => ({
        brand_name,
        generic_name,
        pack_size,
        mrp,
        in_stock,
      }));
    }
  }

  directory.push({
    slug: shop.slug,
    name: shop.name,
    mode: shop.mode || 'retail',
  });

  // Render full SSR HTML with shop metadata (stock loads progressively from /<slug>/stock.json
  // to keep the initial HTML payload tiny on slow 3G/4G connections).
  const appHtml = renderShop({ shop, stock: null });
  const title = `${shop.name.en || shop.name} — UP FSDA Public Disclosure`;
  const desc = `Licence details, registered pharmacist, and medicine stock for ${shop.name.en || shop.name}.`;

  const html = template
    .replace('<!--ssr-title-->UP FSDA Pharmacy Disclosure', title)
    .replace(
      '<!--ssr-description-->Public licence, registered pharmacist, and medicine stock disclosure under UP FSDA order of 1 October 2026.',
      desc
    )
    .replace('<!--ssr-initial-data-->', safeJsonScript('__INITIAL_SHOP__', shop))
    .replace('<!--ssr-outlet-->', appHtml);

  const outShopDir = path.join(DIST_DIR, slug);
  fs.mkdirSync(outShopDir, { recursive: true });
  fs.writeFileSync(path.join(outShopDir, 'index.html'), html, 'utf-8');
  fs.writeFileSync(path.join(outShopDir, 'shop.json'), JSON.stringify(shop, null, 2), 'utf-8');

  if (stock) {
    fs.writeFileSync(path.join(outShopDir, 'stock.json'), JSON.stringify(stock), 'utf-8');
  }

  // Copy pharmacist photo
  if (shop.pharmacist?.photo) {
    const srcPhoto = path.join(SHOPS_DIR, slug, shop.pharmacist.photo);
    if (fs.existsSync(srcPhoto)) {
      fs.copyFileSync(srcPhoto, path.join(outShopDir, shop.pharmacist.photo));
    }
  }

  console.log(`[prerender] Built /${slug}/ (${shop.mode || 'retail'} mode)`);
}

// Pre-render root directory page
const dirHtml = renderDirectory({ directory });
const rootHtml = template
  .replace('<!--ssr-title-->UP FSDA Pharmacy Disclosure', 'UP FSDA Pharmacy Directory')
  .replace('<!--ssr-initial-data-->', safeJsonScript('__SHOP_DIRECTORY__', directory))
  .replace('<!--ssr-outlet-->', dirHtml);

fs.writeFileSync(path.join(DIST_DIR, 'index.html'), rootHtml, 'utf-8');
fs.rmSync(path.join(ROOT, 'dist-ssr'), { recursive: true, force: true });
console.log(`[prerender] Built root index with ${directory.length} shop(s).`);
