# Why We Migrated to Frontend-Only (Vite) for Embed Use

## Summary

`starter-app-frontend-only` was migrated from Next.js-style app structure to a frontend-only Vite build because the target use case is:

- script-tag embedding
- static hosting (including GitHub Pages)
- lightweight UX variant delivery

For this use case, keeping a Next.js backend layer adds complexity without meaningful product value.

## What changed

- Removed reliance on internal backend routes (`/api/proxy/*`, `/api/demo-sessions/*`).
- Moved to direct browser API calls for conversations/refine-query.
- Added stable single-file embed build output (`dist-embed/starter-app.bundle.js`).
- Replaced route-based UX switching with explicit `mode` (`search` or `chat`).

## Why we do not need Next.js backend here

In the embed-first architecture, the backend responsibilities from the previous app were:

1. Proxying API calls to AddSearch.
2. Serving demo-session config from a server file/API.

For current goals, both are unnecessary:

- API proxy:
    - The frontend can call AddSearch endpoints directly using `siteKey`.
    - This removes extra server hops and route maintenance.
- Demo sessions:
    - Runtime config can come from URL params / local config registry.
    - No server-side session lookup is required for basic embedding.

Net effect:

- fewer moving parts
- easier deployment
- lower operational overhead

## Why route-based client routing is not ideal for embedded apps

Embedded widgets should not “own” host-site navigation behavior.

Even with hash routing, router-based app shells add unnecessary coupling and risk:

- possible collisions with host URL/hash behavior
- harder integration in CMS pages or existing SPAs
- extra dependency/runtime cost for little value

For embed scenarios, explicit mode/config is better:

- `mode=search` or `mode=chat`
- deterministic startup behavior
- no routing side effects on the host page

## Vercel-specific perspective

Vercel can host both Next.js and static assets, but for this app:

- We do not need serverless functions for core behavior.
- Static assets + frontend bundle are enough.
- Build output is portable across hosts (Vercel, GitHub Pages, CDN).

Using Vite + static output gives us:

- faster iteration on UX variants
- simpler CI/CD
- cleaner embed distribution model

## Tradeoffs (accepted)

- No server-side demo lifecycle controls (active/expiry enforcement).
- No internal backend abstraction layer.
- Direct browser API calls depend on environment CORS/network policy.

These are acceptable for the current embed-first starter strategy.

## When a backend would still make sense

Reintroduce a backend only if product requirements demand:

- secret-key usage
- strict server-side access control / revocation
- centralized tenant/session management
- audit logging or server-side policy enforcement

Until then, frontend-only is the most pragmatic architecture.

