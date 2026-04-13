# Deploying Demo to GitHub Pages

## Prerequisites

- Push access to the GitHub repository
- Node.js and npm installed

## One-time GitHub setup

1. Go to your repo **Settings > Pages**
2. Set **Source** to **Deploy from a branch**
3. Select branch **`main`** / **`/docs`**
4. Save

## Deploy

```bash
npm run deploy:demo
```

This will:

1. Build the embed bundle (`dist-embed/starter-app.bundle.js`)
2. Assemble the `docs/` folder with `index.html` and `dist-embed/`

Then commit and push to `main` to publish the changes.

The demo will be live at `https://<org>.github.io/<repo>/`.

## Query parameters

The deployed demo page supports the following query parameters:

| Parameter  | Description       |
| ---------- | ----------------- |
| `site_key` | AddSearch site key |
| `mode`     | App mode           |

Example: `https://<org>.github.io/<repo>/?site_key=YOUR_KEY&mode=YOUR_MODE`
