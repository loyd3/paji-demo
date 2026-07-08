import { createRouter, createWebHistory } from 'vue-router';
import { studioRoutes } from './studio.js';
import { adminRoutes } from './admin.js';

const router = createRouter({
  history: createWebHistory(),
  routes: [...studioRoutes, ...adminRoutes],
});

router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const token = localStorage.getItem('paji_token');
    const role = localStorage.getItem('paji_role');
    if (!token || role !== 'admin') {
      return { path: '/admin/login', query: { redirect: to.fullPath } };
    }
  }
});

export default router;
