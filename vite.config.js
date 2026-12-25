import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  build: {
    // Keep original JPEG frames as external files for progressive Canvas preloading.
    assetsInlineLimit: 0,
    target: 'es2020',
  },
  server: {
    port: 5173,
    open: false,
  },
});
