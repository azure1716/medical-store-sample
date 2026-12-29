import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';

export function renderShop({ shop, stock }) {
  return renderToString(<App initialShop={shop} initialStock={stock} />);
}

export function renderDirectory({ directory }) {
  return renderToString(<App directory={directory} />);
}
