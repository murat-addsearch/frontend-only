# Starter App Frontend-Only (Vite)

Frontend-only Search + Chat starter built with React + Vite.

- No Next.js runtime
- No internal `/api/*` routes
- Direct browser calls to AddSearch APIs
- Suitable for GitHub Pages deployment

## Tech Stack

- Vite + React 18
- AddSearch browser SDK via CDN (`addsearch-js-client`, `addsearch-search-ui`)

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Create a single-file embeddable bundle:

```bash
npm run build:bundle
```

Output:

- `dist-embed/starter-app.bundle.js` (stable filename, CSS injected into JS)

## GitHub Pages

Set `GH_PAGES_BASE` during build to your repository path:

```bash
GH_PAGES_BASE=/YOUR_REPO_NAME/ npm run build
```

The app does not use client-side routing. It selects UI mode from `?mode=`:

- `?mode=search` (default)
- `?mode=chat`

## Runtime Config (Frontend-only)

Config resolution order:

1. `?config=KEY` from `app/config/configRegistry.js`
2. URL overrides (`siteKey` / `site_key`, theme, labels, tags, etc.)
3. `default` registry config

Examples:

```txt
/?config=default
/?site_key=YOUR_SITE_KEY
/?site_key=YOUR_SITE_KEY&mode=chat
```

## Direct API Calls

`app/services/conversationsAdapter.js` calls AddSearch directly:

- `POST https://api.addsearch.com/v2/indices/{siteKey}/conversations`
- `POST https://api.addsearch.com/v2/indices/{siteKey}/conversations/{conversationId}`
- `POST https://api.addsearch.com/v2/indices/{siteKey}/conversations/{conversationId}/refine-query`

## Embed Example

An empty host page template is provided at:

- `examples/index.html`

It reads `site_key` and optional `mode` from the page URL and appends them to the bundle script URL.
By default it points to `../dist-embed/starter-app.bundle.js`.

## TODO markers

See root-level `docs/todo.md`.
