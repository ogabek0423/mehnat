import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Global reset
const globalStyles = document.createElement('style');
globalStyles.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
  input:focus, button:focus { outline: 2px solid #1a6bc8; outline-offset: 2px; }
  a { color: inherit; }
  button { font-family: inherit; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #f0ebe0; }
  ::-webkit-scrollbar-thumb { background: #c0b8ac; border-radius: 3px; }
`;
document.head.appendChild(globalStyles);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
