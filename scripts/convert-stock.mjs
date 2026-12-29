#!/usr/bin/env node
/**
 * Converts weekly Excel (.xlsx/.xls) or CSV (.csv) files in ./inbox/
 * into public ./shops/<slug>/stock.json files.
 *
 * Security & Compliance Rules:
 * 1. Strict column whitelist per shop mode.
 * 2. Retail mode NEVER outputs PTR, PTC, purchase_price, cost, or margin.
 * 3. Invalid rows are reported with exact row numbers and skipped cleanly.
 * 4. "lastUpdated" is updated ONLY when a shop's incoming file actually changed.
 *
 * Usage:
 *   npm run stock:convert
 *   node scripts/convert-stock.mjs --inbox ./inbox-samples
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import XLSX from 'xlsx';

const ROOT = process.cwd();
const SHOPS_DIR = path.join(ROOT, 'shops');

const inboxArgIdx = process.argv.indexOf('--inbox');
const INBOX_DIR =
  inboxArgIdx !== -1 && process.argv[inboxArgIdx + 1]
    ? path.resolve(ROOT, process.argv[inboxArgIdx + 1])
    : path.join(ROOT, 'inbox');

const RETAIL_WHITELIST = ['brand_name', 'generic_name', 'pack_size', 'mrp', 'in_stock'];
const HOSPITAL_WHITELIST = [
  'brand_name',
  'generic_name',
  'manufacturer',
  'pack_size',
  'mrp',
  'ptr',
  'ptc',
  'in_stock',
];

const COLUMN_ALIASES = {
  brand: 'brand_name',
  'brand name': 'brand_name',
  medicine: 'brand_name',
  'medicine name': 'brand_name',
  item: 'brand_name',
  generic: 'generic_name',
  'generic name': 'generic_name',
  salt: 'generic_name',
  composition: 'generic_name',
  manufacturer: 'manufacturer',
  company: 'manufacturer',
  mfg: 'manufacturer',
  pack: 'pack_size',
  'pack size': 'pack_size',
  packing: 'pack_size',
  mrp: 'mrp',
  'mrp (inr)': 'mrp',
  ptr: 'ptr',
  ptc: 'ptc',
  stock: 'in_stock',
  'in stock': 'in_stock',
  status: 'in_stock',
  available: 'in_stock',
  availability: 'in_stock',
  qty: 'in_stock',
  quantity: 'in_stock',
};

function normalizeHeader(h) {
  const clean = String(h || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
  return COLUMN_ALIASES[clean] || clean.replace(/\s+/g, '_');
}

function parsePrice(val) {
  if (val === null || val === undefined || String(val).trim() === '') return null;
  const cleaned = String(val).replace(/[₹,\s]/g, '');
  const num = Number(cleaned);
  if (Number.isNaN(num) || num < 0) return NaN;
  return Math.round(num * 100) / 100;
}

function parseStockFlag(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val > 0;
  const s = String(val ?? '')
    .trim()
    .toLowerCase();
  if (['yes', 'y', 'true', 'in stock', 'instock', 'available', '1'].includes(s)) return true;
  if (['no', 'n', 'false', 'out of stock', 'outofstock', 'unavailable', '0'].includes(s)) return false;
  const num = Number(s);
  if (!Number.isNaN(num) && s !== '') return num > 0;
  return null;
}

function formatTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

if (!fs.existsSync(INBOX_DIR)) {
  console.log(`[convert-stock] Inbox directory not found: ${INBOX_DIR}`);
  process.exit(0);
}

const files = fs
  .readdirSync(INBOX_DIR)
  .filter((f) => /\.(xlsx|xls|csv)$/i.test(f))
  .sort();

if (files.length === 0) {
  console.log(`[convert-stock] No Excel/CSV files found in ${INBOX_DIR}. Nothing updated.`);
  process.exit(0);
}

let totalErrors = 0;

for (const file of files) {
  const slug = path.basename(file, path.extname(file)).toLowerCase();
  const shopDir = path.join(SHOPS_DIR, slug);
  const shopJsonPath = path.join(shopDir, 'shop.json');

  if (!fs.existsSync(shopJsonPath)) {
    console.warn(`[convert-stock] SKIP ${file}: No matching shop found at shops/${slug}/shop.json`);
    continue;
  }

  const shop = JSON.parse(fs.readFileSync(shopJsonPath, 'utf-8'));
  const mode = shop.mode === 'hospital' ? 'hospital' : 'retail';
  const whitelist = mode === 'hospital' ? HOSPITAL_WHITELIST : RETAIL_WHITELIST;

  const filePath = path.join(INBOX_DIR, file);
  const fileHash = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

  const stockJsonPath = path.join(shopDir, 'stock.json');
  let existing = null;
  if (fs.existsSync(stockJsonPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(stockJsonPath, 'utf-8'));
    } catch {
      existing = null;
    }
  }

  // Skip updating lastUpdated if the exact same file was already processed
  if (existing && existing.sourceHash === fileHash && existing.mode === mode) {
    console.log(`[convert-stock] UNCHANGED ${slug}: File matches previous import. Keeping lastUpdated=${existing.lastUpdated}.`);
    continue;
  }

  const workbook = XLSX.readFile(filePath, { raw: false });
  const sheetName = workbook.SheetNames[0];
  const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

  // Detect stripped/disallowed columns for audit transparency
  const firstRowKeys = rawRows[0] ? Object.keys(rawRows[0]) : [];
  const strippedColumns = firstRowKeys.filter((k) => !whitelist.includes(normalizeHeader(k)));
  if (strippedColumns.length > 0) {
    console.log(
      `[convert-stock] ${slug} (${mode} mode): Stripped non-whitelisted columns -> ${strippedColumns.join(', ')}`
    );
  }

  const items = [];
  const badRows = [];
  const priceWarnings = [];

  rawRows.forEach((rawRow, index) => {
    const excelRowNum = index + 2; // 1-indexed + header row
    const mapped = {};
    for (const [k, v] of Object.entries(rawRow)) {
      const norm = normalizeHeader(k);
      if (whitelist.includes(norm)) {
        mapped[norm] = typeof v === 'string' ? v.trim() : v;
      }
    }

    const brand_name = String(mapped.brand_name || '').trim();
    const generic_name = String(mapped.generic_name || '').trim();
    const pack_size = String(mapped.pack_size || '').trim();
    const mrp = parsePrice(mapped.mrp);
    const in_stock = parseStockFlag(mapped.in_stock);

    const reasons = [];
    if (!brand_name) reasons.push('missing brand_name');
    if (Number.isNaN(mrp) || mrp === null) reasons.push(`invalid mrp (${mapped.mrp})`);
    if (in_stock === null) reasons.push(`invalid in_stock (${mapped.in_stock})`);

    let item = {
      brand_name,
      generic_name,
      pack_size,
      mrp,
      in_stock,
    };

    if (mode === 'hospital') {
      const manufacturer = String(mapped.manufacturer || '').trim();
      const ptr = parsePrice(mapped.ptr);
      const ptc = parsePrice(mapped.ptc);
      if (Number.isNaN(ptr)) reasons.push(`invalid ptr (${mapped.ptr})`);
      if (Number.isNaN(ptc)) reasons.push(`invalid ptc (${mapped.ptc})`);
      if (
        !Number.isNaN(ptr) && ptr !== null &&
        !Number.isNaN(ptc) && ptc !== null &&
        !Number.isNaN(mrp) && mrp !== null
      ) {
        if (ptc < ptr) {
          priceWarnings.push(
            `Row ${excelRowNum} (${brand_name}): PTC (₹${ptc}) is lower than PTR (₹${ptr}). Confirm PTC is Price to Consumer (patient price), not Price to Chemist.`
          );
        }
        if (ptc > mrp) {
          priceWarnings.push(
            `Row ${excelRowNum} (${brand_name}): PTC (₹${ptc}) exceeds MRP (₹${mrp}).`
          );
        }
      }
      item = {
        brand_name,
        generic_name,
        manufacturer,
        pack_size,
        mrp,
        ptr,
        ptc,
        in_stock,
      };
    }

    if (reasons.length > 0) {
      badRows.push({ row: excelRowNum, reasons });
      totalErrors += 1;
      return;
    }

    items.push(item);
  });

  items.sort((a, b) => a.brand_name.localeCompare(b.brand_name, 'en', { sensitivity: 'base' }));

  const output = {
    lastUpdated: formatTodayISO(),
    mode,
    sourceHash: fileHash,
    totalCount: items.length,
    items,
  };

  fs.writeFileSync(stockJsonPath, JSON.stringify(output, null, 2), 'utf-8');
  console.log(
    `[convert-stock] UPDATED ${slug}: Wrote ${items.length} medicines (lastUpdated=${output.lastUpdated}).`
  );

  if (badRows.length > 0) {
    console.warn(`[convert-stock] ${slug}: Skipped ${badRows.length} invalid row(s):`);
    for (const b of badRows) {
      console.warn(`  - Row ${b.row}: ${b.reasons.join('; ')}`);
    }
  }
  if (priceWarnings.length > 0) {
    console.warn(`[convert-stock] ${slug}: ${priceWarnings.length} pricing warning(s):`);
    for (const w of priceWarnings) {
      console.warn(`  - ${w}`);
    }
  }
}

if (totalErrors > 0) {
  console.warn(`[convert-stock] Completed with ${totalErrors} bad row(s) reported above.`);
}
