import React from 'react';
import { createRoot } from 'react-dom/client';

import '../app/globals.css';
import AppRoot, { resolveMode } from './AppRoot.jsx';

function getSiteKeyFromScript() {
  if (typeof document === 'undefined') return '';
  var script = document.currentScript;
  if (!script || !script.src) return '';
  try {
    var params = new URL(script.src, window.location.href).searchParams;
    return params.get('site_key') || params.get('siteKey') || '';
  } catch (e) {
    return '';
  }
}

function getModeFromScript() {
  if (typeof document === 'undefined') return '';
  var script = document.currentScript;
  if (!script || !script.src) return '';
  try {
    var params = new URL(script.src, window.location.href).searchParams;
    return params.get('mode') || '';
  } catch (e) {
    return '';
  }
}

function getAssetBaseFromScript() {
  if (typeof document === 'undefined') return '';
  var script = document.currentScript;
  if (!script || !script.src) return '';
  var idx = script.src.lastIndexOf('/');
  if (idx < 0) return '';
  return script.src.slice(0, idx + 1);
}

function mount() {
  var scriptSiteKey = getSiteKeyFromScript();
  var scriptMode = getModeFromScript();
  if (scriptSiteKey) {
    window.__STARTER_APP_SITE_KEY = scriptSiteKey;
  }
  if (scriptMode) {
    window.__STARTER_APP_MODE = scriptMode;
  }
  var assetBase = getAssetBaseFromScript();
  if (assetBase) {
    window.__STARTER_APP_ASSET_BASE = assetBase;
  }

  var mountNode = document.getElementById('starter-app-root');
  if (!mountNode) {
    mountNode = document.createElement('div');
    mountNode.id = 'starter-app-root';
    document.body.appendChild(mountNode);
  }

  if (!scriptSiteKey) {
    mountNode.innerHTML =
      '<div style="margin:40px auto;max-width:600px;padding:20px 24px;border:1px solid #e5c07b;' +
      'border-radius:8px;background:#fdf6e3;font-family:system-ui,sans-serif;color:#6b5900;' +
      'text-align:center">' +
      '<p style="margin:0 0 8px;font-size:18px;font-weight:600">Site key is missing</p>' +
      '<p style="margin:0;font-size:14px">Add <code style="background:#fff3cd;padding:2px 6px;' +
      'border-radius:4px">?site_key=YOUR_KEY</code> to the URL to load the app.</p>' +
      '</div>';
    return;
  }

  var mode = resolveMode({ mode: window.__STARTER_APP_MODE });

  createRoot(mountNode).render(
    <React.StrictMode>
      <AppRoot mode={mode} />
    </React.StrictMode>
  );
}

mount();
