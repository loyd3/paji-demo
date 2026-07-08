/** 后台：运营管理（与前台设计路由完全隔离） */
export const adminRoutes = [
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('../views/admin/AdminLogin.vue'),
    meta: { area: 'admin', public: true },
  },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    meta: { area: 'admin', requiresAdmin: true },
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
