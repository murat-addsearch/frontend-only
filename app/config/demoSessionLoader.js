/**
 * config/demoSessionLoader.js
 *
 * Frontend-only runtime config resolver.
 *
 * Resolution order (first match wins):
 *   1. ?config=KEY                       -> local config registry
 *   2. URL override params (siteKey, theme, labels, behavior)
 *   3. default registry config
 *
 * No internal API calls are used in this project.
 */

import { resolveConfig as resolveRegistryConfig } from './configRegistry';

/**
 * Resolve config from the current URL.
 * Kept async to preserve call sites.
 *
 * @returns {Promise<{ config, source, sessionId, error }>}
 */
export async function resolveConfigFromURL() {
  if (typeof window === 'undefined') {
    return { config: {}, source: 'default', sessionId: null, error: null };
  }

  var params = new URLSearchParams(window.location.search);
  var config = {};
  var source = 'default';

  // Priority 1: local registry config (?config=...)
  var configKey = params.get('config');
  if (configKey) {
    config = deepMerge(config, resolveRegistryConfig(configKey));
    source = 'config-registry';
  } else {
    config = deepMerge(config, resolveRegistryConfig('default'));
    source = 'config-registry';
  }

  // Priority 2: URL overrides
  var overrides = parseUrlOverrides(params);
  if (Object.keys(overrides).length > 0) {
    config = deepMerge(config, overrides);
    source = source + '+url-overrides';
  }

  return {
    config: config,
    source: source,
    sessionId: null,
    error: null,
  };
}

function parseUrlOverrides(params) {
  var result = {};
  var siteKey = getParam(params, 'siteKey') || getParam(params, 'site_key');
  if (!siteKey && typeof window !== 'undefined' && window.__STARTER_APP_SITE_KEY) {
    siteKey = String(window.__STARTER_APP_SITE_KEY);
  }
  if (siteKey) result.siteKey = siteKey;

  var initialQuery = getParam(params, 'initialQuery');
  if (initialQuery) result.initialQuery = initialQuery;

  var answerProvider = getParam(params, 'answerProvider');
  if (answerProvider === 'conversations') {
    result.answerProvider = answerProvider;
  }
  // TODO(frontend-only): support additional provider values once implemented (for example aiAnswers).

  var embed = getParam(params, 'embed');
  if (embed === '1' || embed === 'true') {
    result.ui = { embed: true };
  }

  var tags = getParam(params, 'tags');
  if (tags) {
    result.tags = tags.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
  }

  var themeMap = {
    accentColor: 'accentColor',
    bgColor: 'bgColor',
    textColor: 'textColor',
    fontFamily: 'fontFamily',
    logoUrl: 'logoUrl',
    borderRadius: 'borderRadius',
  };
  var theme = extractMappedValues(params, themeMap);
  if (Object.keys(theme).length > 0) result.theme = theme;

  var labelMap = {
    heroTitle: 'heroTitle',
    heroSubtitle: 'heroSubtitle',
    searchPlaceholder: 'searchPlaceholder',
    searchButtonText: 'searchButtonText',
    headerSearchPlaceholder: 'headerSearchPlaceholder',
    aiAnswerLabel: 'aiAnswerLabel',
    followUpPlaceholder: 'followUpPlaceholder',
    footerBrand: 'footerBrand',
    footerBrandUrl: 'footerBrandUrl',
    footerTagline: 'footerTagline',
  };
  var labels = extractMappedValues(params, labelMap);
  if (Object.keys(labels).length > 0) result.labels = labels;

  return result;
}

function getParam(params, key) {
  var value = params.get(key);
  if (!value) return '';
  try {
    return decodeURIComponent(value).trim();
  } catch (e) {
    return value.trim();
  }
}

function extractMappedValues(params, map) {
  var result = {};
  for (var key in map) {
    if (!map.hasOwnProperty(key)) continue;
    var val = getParam(params, key);
    if (val) {
      result[map[key]] = val;
    }
  }
  return result;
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
