import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/main.css';
import { App } from './App.jsx';

const rootEl = document.getElementById('root');
const initialShop = window.__INITIAL_SHOP__ || null;
const initialStock = window.__INITIAL_STOCK__ || null;
const directory = window.__SHOP_DIRECTORY__ || null;

const element = (
  <App initialShop={initialShop} initialStock={initialStock} directory={directory} />
);

if (rootEl.hasChildNodes() && (initialShop || directory)) {
  hydrateRoot(rootEl, element);
} else {
  createRoot(rootEl).render(element);
}
