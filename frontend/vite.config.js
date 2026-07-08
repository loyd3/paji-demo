import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/auth': { target: 'http://localhost:9080', changeOrigin: true },
      '/api': { target: 'http://localhost:9080', changeOrigin: true },
      '/system': { target: 'http://localhost:9080', changeOrigin: true },
    },
  },
});
