import { defineConfig } from 'vite';

// The site is the static redesign/ folder: `npm run dev` serves it at http://localhost:5173.
// `npm run build` (scripts/build-site.mjs) produces dist/, which Cloudflare publishes.
export default defineConfig({
  root: 'redesign',
  // lets a Cloudflare quick tunnel (cloudflared tunnel --url http://localhost:5173) reach the dev server, to test on a phone
  server: { allowedHosts: ['.trycloudflare.com'] },
  build: { outDir: '../dist', emptyOutDir: true },
});
