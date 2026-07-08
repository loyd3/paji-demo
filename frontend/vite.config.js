import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

/** Gitee Pages 项目页需设为 /仓库名/；Vercel/本地用 / */
const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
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
