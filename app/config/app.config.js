/**
 * config/app.config.js
 *
 * Frontend-only config for the AI Search Experience Starter App.
 * No internal /api proxy or session APIs are required.
 *
 * CONFIG FLOW:
 *   config -> services/adapter     (siteKey, apiBase, tags)
 *   config -> orchestration        (behavior: rate limits, max results)
 *   config -> page.js -> components (labels, theme — passed as props)
 */

var DEFAULTS = {
  // AddSearch public site key. Override via URL, registry, or env var fallback.
  siteKey: '',

  // Direct AddSearch API base (browser requests).
  apiBase: 'https://api.addsearch.com/v2/indices',
  tags: ['sender:starter-app-frontend-only'],

  // 'conversations' is the only implemented initial answer provider.
  // TODO(frontend-only): implement aiAnswers provider for initial response flow.
  answerProvider: 'conversations',

  // UI-level behavior
  rateLimitMs: 2000,
  maxFollowUpLength: 210,
  maxRelatedResults: 4,
  initialQuery: '',

  // Optional UI shell mode for embeds
  ui: {
    embed: false,
  },

  suggestions: {
    enabled: true,
    debounceMs: 200,
    maxResults: 5,
    minChars: 2,
  },

  filterOptions: {
    all: { label: 'All Results', filter: {}, active: true },
  },
  sortOptions: [
    { label: 'Sort by Relevance', sortBy: 'relevance', order: 'desc', active: true },
  ],
  containerIds: {
    results: 'addsearch-results',
    filters: 'addsearch-filters',
    sortBy: 'addsearch-sortby',
    pagination: 'addsearch-pagination',
  },

  labels: {
    heroTitle: 'AI Search That Combines Instant Answers With Powerful Search Results.',
    heroSubtitle: 'Live in Days.',
    searchPlaceholder: 'Ask a question or search by keyword...',
    searchButtonText: 'Search',
    headerSearchPlaceholder: 'Ask anything...',
    aiAnswerLabel: 'AI Answer',
    aiAnswerStreaming: 'Streaming...',
    aiAnswerLoading: 'Generating answer...',
    diveButtonText: 'Dive Deeper ->',
    initialAnswerLabel: 'Initial answer',
    followUpPlaceholder: 'Ask a follow-up...',
    freshQuestionPlaceholder: 'Ask a question...',
    resetButtonText: 'Reset conversation',
    relatedResultsLabel: 'Related Search Results',
    searchTabLabel: 'Search',
    diveTabLabel: 'Dive Deeper',
    exploringLabel: 'Exploring',
    resumeButtonText: 'Resume Dive Deeper ->',
    resetAllButtonText: 'Reset',
    footerText: 'Powered by',
    footerBrand: 'AddSearch',
    footerBrandUrl: 'https://www.addsearch.com/',
    footerTagline: '- AI Answers - AI Conversations',
    sourcesLabel: '{count} sources',
  },

  theme: {
    accentColor: null,
    bgColor: null,
    textColor: null,
    fontFamily: null,
    logoUrl: null,
    borderRadius: null,
  },
};

var _config = deepMerge({}, DEFAULTS);
applyEnvFallback();

export function loadConfig(overrides) {
  _config = deepMerge(deepMerge({}, DEFAULTS), overrides || {});
  if (!_config.siteKey) applyEnvFallback();

  if (!_config.siteKey) {
    console.error('[Config] No siteKey configured. Pass ?siteKey=... or set NEXT_PUBLIC_ADDSEARCH_SITEKEY.');
  }

  return _config;
}

export function getConfig() {
  return _config;
}

export function getConfigSection(key) {
  return _config[key];
}

function applyEnvFallback() {
  if (!_config.siteKey && typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_ADDSEARCH_SITEKEY) {
    _config.siteKey = import.meta.env.VITE_ADDSEARCH_SITEKEY;
  }
}

function deepMerge(target, source) {
  var result = Object.assign({}, target);
  for (var key in source) {
    if (!source.hasOwnProperty(key)) continue;
    if (
      source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) &&
      target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])
    ) {
      result[key] = deepMerge(target[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export default _config;
