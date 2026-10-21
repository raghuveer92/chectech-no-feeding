import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://182.72.236.143:8082',
        changeOrigin: true,
      },
      '/orders': {
        target: 'http://182.72.236.143:8082',
        changeOrigin: true,
      },
    },
  },
});
