import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

console.log('Main.tsx is executing');
const rootElement = document.getElementById('root');
if (rootElement) {
  const indicator = document.createElement('div');
  indicator.style.display = 'none';
  indicator.id = 'react-executing-indicator';
  document.body.appendChild(indicator);
  console.log('Root element found, rendering...');
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
} else {
  console.error('Root element not found!');
}
