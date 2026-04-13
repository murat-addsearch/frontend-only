import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

// For GitHub Pages project sites, set GH_PAGES_BASE to "/<repo-name>/" in CI.
export default defineConfig(function ({ mode }) {
  var isEmbed = mode === 'embed';

  return {
    plugins: isEmbed ? [react(), cssInjectedByJsPlugin()] : [react()],
    base: process.env.GH_PAGES_BASE || '/',
    build: isEmbed
      ? {
          outDir: 'dist-embed',
          emptyOutDir: true,
          cssCodeSplit: false,
          lib: {
            entry: 'src/embed-entry.jsx',
            name: 'StarterAppBundle',
            formats: ['iife'],
            fileName: function () { return 'starter-app.bundle.js'; },
          },
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
              intro: 'var process = window.process || { env: { NODE_ENV: "production" } }; window.process = process;',
            },
          },
        }
      : undefined,
  };
});
