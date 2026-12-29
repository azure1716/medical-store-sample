import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { formatRupees } from '../i18n.js';
import { useSectionReveal } from '../hooks/useSectionReveal.js';

const PAGE_SIZE = 60;

function Highlight({ text, query }) {
  const str = String(text || '');
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!str || tokens.length === 0) return str;

  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = str.split(regex);

  return parts.map((part, i) =>
    tokens.includes(part.toLowerCase()) ? (
      <mark className="search-hl" key={i}>
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function MedicinesSection({ shop, initialStock, t }) {
  const [sectionRef, visible] = useSectionReveal();
  const isHospital = shop.mode === 'hospital';

  const [stockData, setStockData] = useState(initialStock || null);
  const [status, setStatus] = useState(initialStock ? 'ready' : 'loading');
  const [query, setQuery] = useState('');
  const [availability, setAvailability] = useState('all');
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'price_asc' | 'price_desc'
  const [renderLimit, setRenderLimit] = useState(PAGE_SIZE);

  const deferredQuery = useDeferredValue(query);
  const sentinelRef = useRef(null);

  const fetchStock = () => {
    setStatus('loading');
    fetch(`/${shop.slug}/stock.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setStockData(data);
        setStatus('ready');
      })
      .catch(() => {
        setStatus('error');
      });
  };

  useEffect(() => {
    setQuery('');
    setAvailability('all');
    setSortBy('name');
    if (initialStock) {
      setStockData(initialStock);
      setStatus('ready');
    } else {
      fetchStock();
    }
  }, [shop.slug]);

  const indexedItems = useMemo(() => {
    const raw = stockData?.items || [];
    return raw.map((item, idx) => ({
      ...item,
      _key: `${item.brand_name}-${item.pack_size || ''}-${idx}`,
      _search: `${item.brand_name || ''} ${item.generic_name || ''} ${item.pack_size || ''} ${isHospital ? item.manufacturer || '' : ''}`.toLowerCase(),
    }));
  }, [stockData, isHospital]);

  // Items matching the search query (used to compute live filter pill counts)
  const searchMatchedItems = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];
    if (tokens.length === 0) return indexedItems;

    return indexedItems.filter((item) => {
      for (let i = 0; i < tokens.length; i += 1) {
        if (!item._search.includes(tokens[i])) return false;
      }
      return true;
    });
  }, [indexedItems, deferredQuery]);

  const counts = useMemo(() => {
    let inCount = 0;
    for (let i = 0; i < searchMatchedItems.length; i += 1) {
      if (searchMatchedItems[i].in_stock) inCount += 1;
    }
    return {
      all: searchMatchedItems.length,
      in: inCount,
      out: searchMatchedItems.length - inCount,
    };
  }, [searchMatchedItems]);

  const filteredItems = useMemo(() => {
    const list =
      availability === 'all'
        ? searchMatchedItems
        : searchMatchedItems.filter((item) =>
            availability === 'in' ? item.in_stock : !item.in_stock
          );

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => (Number(a.mrp) || 0) - (Number(b.mrp) || 0));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => (Number(b.mrp) || 0) - (Number(a.mrp) || 0));
    } else {
      sorted.sort((a, b) =>
        String(a.brand_name || '').localeCompare(String(b.brand_name || ''), 'en', {
          sensitivity: 'base',
        })
      );
    }
    return sorted;
  }, [searchMatchedItems, availability, sortBy]);

  useEffect(() => {
    setRenderLimit(PAGE_SIZE);
  }, [deferredQuery, availability, sortBy]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (renderLimit >= filteredItems.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRenderLimit((prev) => Math.min(prev + PAGE_SIZE, filteredItems.length));
        }
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [renderLimit, filteredItems.length]);

  const visibleItems = filteredItems.slice(0, renderLimit);
  const lastUpdated = stockData?.lastUpdated || '—';

  return (
    <section
      id="medicines"
      ref={sectionRef}
      className={`section${visible ? ' is-visible' : ''}`}
      aria-labelledby="heading-medicines"
    >
      <div className="container">
        <div className="panel panel--flush">
          <div className="panel-header panel-header--pad">
            <div className="panel-title-wrap">
              <span className="section-icon section-icon--teal" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                  <path d="m8.5 8.5 7 7" />
                </svg>
              </span>
              <div>
                <h2 id="heading-medicines" className="section-heading">
                  {t.sec03Heading}
                </h2>
                <p className="section-meta">
                  {t.lastUpdated}: <time dateTime={lastUpdated}>{lastUpdated}</time>
                </p>
              </div>
            </div>
            {status === 'ready' && (
              <span className="pill-badge pill-badge--neutral" aria-live="polite">
                {t.showingCount(visibleItems.length, filteredItems.length)}
              </span>
            )}
          </div>

          <div className="stock-controls">
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <label htmlFor="med-search" className="skip-link">
                {isHospital ? t.searchPlaceholderHospital : t.searchPlaceholder}
              </label>
              <input
                id="med-search"
                type="search"
                className="search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isHospital ? t.searchPlaceholderHospital : t.searchPlaceholder}
                autoComplete="off"
                spellCheck="false"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label={t.clear}
                >
                  {t.clear}
                </button>
              )}
            </div>

            <div className="filter-bar">
              <div className="filter-tabs" role="group" aria-label="Availability filter">
                <button
                  type="button"
                  className="filter-tab"
                  aria-pressed={availability === 'all'}
                  onClick={() => setAvailability('all')}
                >
                  {t.filterAll}
                  {status === 'ready' && <span className="filter-count">({counts.all})</span>}
                </button>
                <button
                  type="button"
                  className="filter-tab"
                  aria-pressed={availability === 'in'}
                  onClick={() => setAvailability('in')}
                >
                  {t.filterInStock}
                  {status === 'ready' && <span className="filter-count">({counts.in})</span>}
                </button>
                <button
                  type="button"
                  className="filter-tab"
                  aria-pressed={availability === 'out'}
                  onClick={() => setAvailability('out')}
                >
                  {t.filterOutOfStock}
                  {status === 'ready' && <span className="filter-count">({counts.out})</span>}
                </button>
              </div>

              <select
                className="sort-select"
                aria-label="Sort medicines"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Sort: Name (A–Z)</option>
                <option value="price_asc">Sort: Price (Low → High)</option>
                <option value="price_desc">Sort: Price (High → Low)</option>
              </select>
            </div>

            {isHospital && (
              <p className="price-legend">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>{t.priceLegend}</span>
              </p>
            )}
          </div>

          {status === 'loading' && (
            <div className="state-box" role="status">
              <p className="state-title">{t.loadingTitle}</p>
              <p className="state-desc">{t.loadingDesc}</p>
            </div>
          )}

          {status === 'error' && (
            <div className="state-box" role="alert">
              <p className="state-title">{t.errorTitle}</p>
              <p className="state-desc">{t.errorDesc}</p>
              <button type="button" className="btn btn-primary" onClick={fetchStock}>
                {t.retry}
              </button>
            </div>
          )}

          {status === 'ready' && indexedItems.length === 0 && (
            <div className="state-box">
              <p className="state-title">{t.emptyTitle}</p>
              <p className="state-desc">{t.emptyDesc}</p>
            </div>
          )}

          {status === 'ready' && indexedItems.length > 0 && filteredItems.length === 0 && (
            <div className="state-box" role="status">
              <p className="state-title">{t.noResultsTitle}</p>
              <p className="state-desc">{t.noResultsDesc(query || availability)}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setQuery('');
                  setAvailability('all');
                }}
              >
                {t.clearFilters}
              </button>
            </div>
          )}

          {status === 'ready' && visibleItems.length > 0 && (
            <>
              <div
                className={`med-table-head ${isHospital ? 'med-table-head--hospital' : 'med-table-head--retail'}`}
                aria-hidden="true"
              >
                <span>{t.colBrand}</span>
                <span>{t.colGeneric}</span>
                {isHospital && <span>{t.colManufacturer}</span>}
                <span>{t.colPack}</span>
                <span>{t.colMrp}</span>
                {isHospital && <span>{t.colPtr} / {t.colPtc}</span>}
                <span style={{ textAlign: 'right' }}>{t.colStatus}</span>
              </div>

              <ul className="med-list">
                {visibleItems.map((item) => (
                  <li
                    key={item._key}
                    className={`med-row ${isHospital ? 'med-row--hospital' : 'med-row--retail'}`}
                  >
                    <div className="med-row-top">
                      <div className="med-name-wrap">
                        <p className="med-brand">
                          <Highlight text={item.brand_name} query={deferredQuery} />
                        </p>
                        <p className="med-generic med-mobile-only">
                          <Highlight text={item.generic_name} query={deferredQuery} />
                        </p>
                        {isHospital && item.manufacturer && (
                          <p className="med-manufacturer med-mobile-only">
                            <Highlight text={item.manufacturer} query={deferredQuery} />
                          </p>
                        )}
                      </div>
                      <span
                        className={`stock-badge med-mobile-only ${
                          item.in_stock ? 'stock-badge--in' : 'stock-badge--out'
                        }`}
                      >
                        {item.in_stock ? t.inStock : t.outOfStock}
                      </span>
                    </div>

                    <div className="med-mobile-meta">
                      {item.pack_size && (
                        <span className="med-mobile-kv">
                          <span className="med-mobile-k">{t.colPack}</span>
                          <span>
                            <Highlight text={item.pack_size} query={deferredQuery} />
                          </span>
                        </span>
                      )}
                      <span className="med-mobile-kv">
                        <span className="med-mobile-k">{t.colMrp}</span>
                        <span className="med-price">{formatRupees(item.mrp)}</span>
                      </span>
                      {isHospital && (
                        <>
                          <span className="med-mobile-kv">
                            <span className="med-mobile-k">{t.colPtr}</span>
                            <span className="med-price">{formatRupees(item.ptr)}</span>
                          </span>
                          <span className="med-mobile-kv">
                            <span className="med-mobile-k">{t.colPtc}</span>
                            <span className="med-price med-price--patient">{formatRupees(item.ptc)}</span>
                          </span>
                        </>
                      )}
                    </div>

                    <span className="med-desktop-cell">
                      <Highlight text={item.generic_name || '—'} query={deferredQuery} />
                    </span>
                    {isHospital && (
                      <span className="med-desktop-cell med-desktop-mfg">
                        <Highlight text={item.manufacturer || '—'} query={deferredQuery} />
                      </span>
                    )}
                    <span className="med-desktop-cell med-desktop-mono">
                      <Highlight text={item.pack_size || '—'} query={deferredQuery} />
                    </span>
                    <span className="med-desktop-cell med-desktop-mono med-price">
                      {formatRupees(item.mrp)}
                    </span>
                    {isHospital && (
                      <span className="med-desktop-cell med-desktop-mono">
                        <span className="med-ptr-val">{formatRupees(item.ptr)}</span>
                        <span className="med-slash">/</span>
                        <span className="med-price--patient">{formatRupees(item.ptc)}</span>
                      </span>
                    )}
                    <span
                      className={`med-desktop-cell med-desktop-status stock-badge ${
                        item.in_stock ? 'stock-badge--in' : 'stock-badge--out'
                      }`}
                    >
                      {item.in_stock ? t.inStock : t.outOfStock}
                    </span>
                  </li>
                ))}
              </ul>

              {renderLimit < filteredItems.length && (
                <div className="load-more-wrap" ref={sentinelRef}>
                  <span className="stock-summary">
                    {t.showingCount(visibleItems.length, filteredItems.length)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      setRenderLimit((prev) => Math.min(prev + PAGE_SIZE, filteredItems.length))
                    }
                  >
                    {t.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
