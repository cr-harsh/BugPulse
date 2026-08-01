import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Resolve the single, canonical React copy so that the app and its
// dependencies (e.g. framer-motion) all share one React instance. Under
// pnpm's nested module layout, Vite can otherwise pre-bundle a second copy
// of React, which triggers "Invalid hook call" errors from library
// components that call hooks (like framer-motion's motion.* components).
const reactPath = fileURLToPath(
  new URL('./node_modules/react', import.meta.url)
);
const reactDomPath = fileURLToPath(
  new URL('./node_modules/react-dom', import.meta.url)
);

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      react: reactPath,
      'react-dom': reactDomPath,
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'framer-motion'],
  },
});
