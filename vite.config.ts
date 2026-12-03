import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // bundle these up front, so Vite never re-bundles them while a page is open (that broke React on a phone)
  // the Cloudflare quick tunnel (*.trycloudflare.com) for testing on a phone; no-store so a reload always gets the latest build
  preview: { allowedHosts: ['.trycloudflare.com'], headers: { 'Cache-Control': 'no-store' } },
  server: { allowedHosts: ['.trycloudflare.com'] },
  optimizeDeps: { include: ['react', 'react-dom/client', 'three', 'three/examples/jsm/utils/BufferGeometryUtils.js', 'matter-js'] },
});
