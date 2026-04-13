/**
 * services/conversationsAdapter.js
 *
 * Raw HTTP layer for direct browser calls to AddSearch AI Conversations API.
 * ALL fetch() calls for AI Conversations go through this file.
 * Returns raw Response objects. Normalization happens in conversationsService.
 */

import { getConfig } from '../config/app.config';

var _abortController = null;

/**
 * Start a new conversation or send a follow-up.
 */
export function fetchConversation(question, conversationId, streaming) {
  abort();
  _abortController = new AbortController();

  var config = getConfig();
  var siteKey = config.siteKey;
  var base = (config.apiBase || 'https://api.addsearch.com/v2/indices').replace(/\/+$/, '');
  if (!siteKey) {
    return Promise.reject(new Error('Missing siteKey.'));
  }

  var url = base + '/' + encodeURIComponent(siteKey) + '/conversations';
  if (conversationId) {
    url += '/' + encodeURIComponent(conversationId);
  }

  // TODO(frontend-only): if browser CORS blocks direct calls in your environment,
  // add a small external proxy and point adapter calls there.
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: question,
      streaming: !!streaming,
      aiConversations: true,
      tags: Array.isArray(config.tags) ? config.tags : [],
    }),
    signal: _abortController.signal,
  });
}

/**
 * Call the refine-query endpoint.
 */
export function fetchRefineQuery(question, conversationId) {
  var config = getConfig();
  var siteKey = config.siteKey;
  var base = (config.apiBase || 'https://api.addsearch.com/v2/indices').replace(/\/+$/, '');
  if (!siteKey) {
    return Promise.reject(new Error('Missing siteKey.'));
  }
  if (!conversationId) {
    return Promise.reject(new Error('Missing conversationId.'));
  }

  var url = base + '/' + encodeURIComponent(siteKey) + '/conversations/' + encodeURIComponent(conversationId) + '/refine-query';

  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: question,
    }),
  });
}

/** Abort the current in-progress request. */
export function abort() {
  if (_abortController) {
    _abortController.abort();
    _abortController = null;
  }
}
