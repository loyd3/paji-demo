/** 前台：谷子设计 / Live2D 工坊 */
export const studioRoutes = [
  {
    path: '/',
    name: 'designer',
    component: () => import('../views/DesignerView.vue'),
    meta: { area: 'studio' },
  },
  {
    path: '/live2d',
    name: 'live2d-studio',
    component: () => import('../views/Live2dStudioView.vue'),
    meta: { area: 'studio' },
  },
  {
    path: '/live2d/:pathMatch(.*)*',
    redirect: { name: 'live2d-studio' },
  },
];
