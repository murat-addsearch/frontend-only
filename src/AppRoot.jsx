import React from 'react';

import HomePage from '../app/page.jsx';
import ChatPage from '../app/chat/page.jsx';

function normalizeMode(value) {
  if (!value) return 'search';
  var mode = String(value).toLowerCase();
  return mode === 'chat' ? 'chat' : 'search';
}

export function resolveMode(options) {
  var params = new URLSearchParams(window.location.search);
  var fromUrl = params.get('mode');
  var fromOptions = options && options.mode;
  return normalizeMode(fromOptions || fromUrl);
}

export default function AppRoot({ mode }) {
  var resolved = normalizeMode(mode);
  if (resolved === 'chat') return <ChatPage />;
  return <HomePage />;
}

