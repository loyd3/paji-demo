import request from './request.js';

export const authApi = {
  login: (username, password) =>
    request.post('/auth/login', { username, password }),
  getInfo: () => request.get('/auth/info'),
};

export const catalogApi = {
  getProducts: () => request.get('/api/catalog/products'),
  getTemplates: () => request.get('/api/catalog/templates'),
};

export const designApi = {
  save: (data) => request.post('/api/designs', data),
  myList: () => request.get('/api/designs/my'),
};

export const orderApi = {
  create: (data) => request.post('/api/orders', data),
  myList: () => request.get('/api/orders/my'),
};

export const adminApi = {
  dashboard: () => request.get('/system/dashboard'),
  orders: () => request.get('/system/order/list'),
  updateOrderStatus: (id, status) =>
    request.put(`/system/order/${id}/status`, { status }),
  designs: () => request.get('/system/design/list'),
  templates: () => request.get('/system/template/list'),
  addTemplate: (data) => request.post('/system/template', data),
  updateTemplate: (id, data) => request.put(`/system/template/${id}`, data),
  deleteTemplate: (id) => request.delete(`/system/template/${id}`),
};
