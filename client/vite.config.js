import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development every request to /api is forwarded to the Express server,
// so the client code can always call "/api/..." (same as on Vercel).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
