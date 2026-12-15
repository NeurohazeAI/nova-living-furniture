import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`         -> normal multi-file build in /dist (for Netlify, Vercel, etc.)
// `npm run build:single`  -> one self-contained index.html (used for the Claude Artifacts preview)
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
}));
