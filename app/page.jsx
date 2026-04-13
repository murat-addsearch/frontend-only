/**
 * app/page.js — Starter App entry point
 *
 * Config resolution (async, first match wins):
 *   ?config=KEY       → local config registry lookup (dev/testing)
 *   URL params        → frontend-only overrides (siteKey/theme/labels/etc.)
 *   (neither)         → defaults
 *
 * Test URLs:
 *   /                          → default AddSearch demo
 *   /?config=default           → dev: config registry
 *   /?config=ecommerce         → dev: config registry
 *   /?siteKey=YOUR_SITE_KEY    → direct runtime config
 */
'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { loadConfig } from './config/app.config';
import { resolveConfigFromURL } from './config/demoSessionLoader';
import * as orchestrator from './orchestration/searchOrchestrator';

// Components (all dumb — receive labels via props, never import config)
import Header from './components/Header';
import Landing from './components/Landing';
import ModeToggle from './components/ModeToggle';
import ExplorationBanner from './components/ExplorationBanner';
import AiAnswerCard from './components/AiAnswerCard';
import ConversationThread from './components/ConversationThread';
import FollowUpInput from './components/FollowUpInput';
import RelatedResults from './components/RelatedResults';
import LoadingDots from './components/LoadingDots';

export default function HomePage() {
  // ── Config loading state (async to keep a uniform interface) ──
  var [configReady, setConfigReady] = useState(false);
  var configRef = useRef(null);
  var sessionRef = useRef(null);

  useEffect(function () {
    if (configRef.current) return; // Already loaded

    resolveConfigFromURL().then(function (resolved) {
      configRef.current = loadConfig(resolved.config);
      sessionRef.current = resolved;
      setConfigReady(true);
    });
  }, []);

  // ── Show loading while config is being fetched ──
  if (!configReady || !configRef.current) {
    return (
      <main className="px-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <LoadingDots />
        </div>
      </main>
    );
  }

  // ── Check if site_key was explicitly provided ──
  if (!hasSiteKeyParam()) {
    return <MissingSiteKeyBanner />;
  }

  // ── Config is ready — render the app ──
  return <AppWithConfig config={configRef.current} session={sessionRef.current} />;
}

/**
 * Inner component — only renders after config is loaded.
 * This separation keeps hooks unconditional (React rules of hooks).
 */
function AppWithConfig({ config, session }) {
  var labels = config.labels;
  var theme = config.theme;

  // ── Apply theme CSS variables ──
  useEffect(function () {
    if (typeof document === 'undefined') return;
    var root = document.documentElement;
    if (theme.accentColor) root.style.setProperty('--accent', theme.accentColor);
    if (theme.bgColor) root.style.setProperty('--bg', theme.bgColor);
    if (theme.textColor) root.style.setProperty('--text', theme.textColor);
    if (theme.fontFamily) root.style.setProperty('--font', theme.fontFamily);
    if (theme.borderRadius) root.style.setProperty('--radius', theme.borderRadius);
  }, [theme]);

  // ── React state: single source of truth ──
  var [state, setState] = useState(orchestrator.INITIAL_STATE);

  var stateRef = useRef(state);
  stateRef.current = state;
  var getState = useCallback(function () { return stateRef.current; }, []);

  // ── Initialize orchestrator ──
  var initialized = useRef(false);
  if (!initialized.current) {
    orchestrator.init(setState, getState);
    initialized.current = true;
  }

  // ── Auto-execute initial query if configured ──
  var autoSearched = useRef(false);
  useEffect(function () {
    if (config.initialQuery && !autoSearched.current) {
      autoSearched.current = true;
      orchestrator.doSearch(config.initialQuery);
    }
  }, [config.initialQuery]);

  // ── Logo URL ──
  var assetBase = (typeof window !== 'undefined' && window.__STARTER_APP_ASSET_BASE)
    ? window.__STARTER_APP_ASSET_BASE
    : (import.meta.env.BASE_URL || '/');
  var logoUrl = theme.logoUrl || (assetBase + 'add_search_logo.png');

  // ── Shared search input props ──
  var searchProps = {
    query: state.query,
    suggestions: state.suggestions,
    showSuggestions: state.showSuggestions,
    onInputChange: orchestrator.handleInputChange,
    onSubmit: function () { orchestrator.clearSuggestions(); orchestrator.doSearch(state.query.trim()); },
    onSelectSuggestion: orchestrator.selectSuggestion,
    onFocus: orchestrator.showSuggestions,
    onBlur: orchestrator.hideSuggestions,
  };

  return (
    <main className="px-page">
      {/* ── Header ── */}
      <Header
        hasSearched={state.hasSearched}
        logoUrl={logoUrl}
        placeholder={labels.headerSearchPlaceholder}
        {...searchProps}
      />

      {/* ── Landing ── */}
      {!state.hasSearched && (
        <Landing
          title={labels.heroTitle}
          subtitle={labels.heroSubtitle}
          placeholder={labels.searchPlaceholder}
          buttonText={labels.searchButtonText}
          {...searchProps}
        />
      )}

      {/* ── Search + Dive views ── */}
      {state.hasSearched && (
        <div className="px-content">
          <ModeToggle
            activeView={state.view}
            searchLabel={labels.searchTabLabel}
            diveLabel={labels.diveTabLabel}
            onSwitchToSearch={orchestrator.switchToSearch}
            onSwitchToDive={orchestrator.switchToDive}
          />

          {/* ═══ SEARCH TAB ═══ */}
          {state.view === 'search' && (
            <div className="px-search-pane">
              {state.returnedFromDive && state.hasDiveSession && (
                <ExplorationBanner
                  topic={state.refinedQuery || state.latestDiveQuery || state.query}
                  exploringLabel={labels.exploringLabel}
                  resumeLabel={labels.resumeButtonText}
                  resetLabel={labels.resetAllButtonText}
                  onResume={orchestrator.switchToDive}
                  onReset={orchestrator.resetAll}
                />
              )}

              {state.showAiAnswer && (
                <>
                  {state.aiLoading && <LoadingDots message={labels.aiAnswerLoading} />}
                  {(state.aiStreaming || (!state.aiLoading && state.aiAnswer)) && (
                    <AiAnswerCard
                      answer={state.aiAnswer}
                      sources={state.aiSources}
                      isStreaming={state.aiStreaming}
                      label={labels.aiAnswerLabel}
                      streamingLabel={labels.aiAnswerStreaming}
                      sourcesLabel={labels.sourcesLabel}
                      diveButtonText={labels.diveButtonText}
                      showDiveCta={true}
                      onDiveDeeper={orchestrator.switchToDive}
                    />
                  )}
                </>
              )}

              <div className="px-keyword-section">
                <div className="px-keyword-toolbar">
                  <div id={config.containerIds.filters} className="px-filters-container" />
                  <div id={config.containerIds.sortBy} className="px-sortby-container" />
                </div>
                <div id={config.containerIds.results} className="px-results-container" />
                <div id={config.containerIds.pagination} className="px-pagination-container" />
              </div>
            </div>
          )}

          {/* ═══ DIVE DEEPER TAB ═══ */}
          {state.view === 'dive' && (
            <div className="px-dive-pane">
              <div className="px-dive-toolbar">
                <button className="px-dive-reset" onClick={orchestrator.resetConversation}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                  </svg>
                  {labels.resetButtonText}
                </button>
              </div>

              {state.aiAnswer && (
                <AiAnswerCard
                  answer={state.aiAnswer}
                  sources={state.aiSources}
                  isStreaming={false}
                  label={labels.initialAnswerLabel}
                  query={state.query}
                  sourcesLabel={labels.sourcesLabel}
                />
              )}

              <ConversationThread
                messages={state.messages}
                isLoading={state.followUpLoading}
                isStreaming={state.followUpStreaming}
                streamingText={state.streamingText}
                streamingLabel={labels.aiAnswerStreaming}
              />

              {!state.followUpLoading && !state.followUpStreaming && (
                <RelatedResults
                  results={state.relatedResults}
                  totalHits={state.totalRelated}
                  headline={labels.relatedResultsLabel}
                  onViewAll={orchestrator.switchToSearch}
                />
              )}

              <FollowUpInput
                onSubmit={orchestrator.doFollowUp}
                isDisabled={state.followUpLoading || state.followUpStreaming}
                hasConversation={state.conversationStarted}
                followUpPlaceholder={labels.followUpPlaceholder}
                freshPlaceholder={labels.freshQuestionPlaceholder}
                maxLength={config.maxFollowUpLength}
              />
            </div>
          )}
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="px-footer">
        <p>
          {labels.footerText}{' '}
          <a href={labels.footerBrandUrl} target="_blank" rel="noopener noreferrer">{labels.footerBrand}</a>
          {' '}{labels.footerTagline}
        </p>
      </footer>
    </main>
  );
}

function hasSiteKeyParam() {
  if (typeof window === 'undefined') return false;
  var params = new URLSearchParams(window.location.search);
  if (params.get('site_key') || params.get('siteKey')) return true;
  if (window.__STARTER_APP_SITE_KEY) return true;
  return false;
}

function MissingSiteKeyBanner() {
  return (
    <main style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div style={{
        maxWidth: 600, padding: '20px 24px', border: '1px solid #e5c07b',
        borderRadius: 8, background: '#fdf6e3', color: '#6b5900',
        textAlign: 'center', fontFamily: 'system-ui, sans-serif',
      }}>
        <p style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>Site key is missing</p>
        <p style={{ margin: 0, fontSize: 14 }}>
          Add <code style={{ background: '#fff3cd', padding: '2px 6px', borderRadius: 4 }}>?site_key=YOUR_KEY</code> to the URL to load the app.
        </p>
      </div>
    </main>
  );
}
