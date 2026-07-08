import { createRouter, createWebHistory } from 'vue-router';
import DesignerView from '../views/DesignerView.vue';

const routes = [
  { path: '/', name: 'designer', component: DesignerView },
  {
    path: '/live2d',
    name: 'live2d-studio',
    component: () => import('../views/Live2dStudioView.vue'),
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('../views/admin/AdminLogin.vue'),
  },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    meta: { requiresAdmin: true },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('../views/admin/Dashboard.vue'),
      },
      {
        path: 'orders',
        name: 'admin-orders',
        component: () => import('../views/admin/OrderManage.vue'),
      },
      {
        path: 'designs',
        name: 'admin-designs',
        component: () => import('../views/admin/DesignManage.vue'),
      },
      {
        path: 'templates',
        name: 'admin-templates',
        component: () => import('../views/admin/TemplateManage.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const token = localStorage.getItem('paji_token');
    const role = localStorage.getItem('paji_role');
    if (!token || role !== 'admin') {
      return '/admin/login';
    }
  }
});

export default router;
