import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React dev server runs on 5173 and proxies /api to the Express server on 4000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
    },
  },
});
