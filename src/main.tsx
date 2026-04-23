import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const rootKey = Symbol.for('__react_root__');

if (!(container as any)[rootKey]) {
  (container as any)[rootKey] = createRoot(container);
}

const root = (container as any)[rootKey];
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);

