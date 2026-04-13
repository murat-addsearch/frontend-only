import React from 'react';
import { createRoot } from 'react-dom/client';

import '../app/globals.css';
import AppRoot, { resolveMode } from './AppRoot.jsx';

var mode = resolveMode();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppRoot mode={mode} />
  </React.StrictMode>
);
