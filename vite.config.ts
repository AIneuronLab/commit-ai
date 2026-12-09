import { defineConfig } from 'vite';

// The site is the static redesign/ folder: `npm run dev` serves it at http://localhost:5173.
// `npm run build` (scripts/build-site.mjs) produces dist/, which Cloudflare publishes.
export default defineConfig({
  root: 'redesign',
  build: { outDir: '../dist', emptyOutDir: true },
});
