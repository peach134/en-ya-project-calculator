import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './layout.css';

if (document.fonts?.load) {
  const root = document.documentElement;
  root.dataset.displayFont = 'loading';
  const reveal = (status) => {
    if (root.dataset.displayFont === 'loading') root.dataset.displayFont = status;
  };
  const fallbackTimer = window.setTimeout(() => reveal('fallback'), 1800);

  Promise.all([
    document.fonts.load('600 1rem Unbounded', 'Sleep Student'),
    document.fonts.load('600 1rem Unbounded', 'Калькулятор сна студента'),
  ]).then(
    (faces) => reveal(faces.every((subset) => subset.length) ? 'ready' : 'fallback'),
    () => reveal('fallback'),
  ).finally(() => window.clearTimeout(fallbackTimer));
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
