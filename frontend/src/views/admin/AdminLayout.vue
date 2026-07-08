<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
const username = localStorage.getItem('paji_username') || 'admin';

const menus = [
  { path: '/admin/dashboard', label: '控制台', icon: '📊' },
  { path: '/admin/orders', label: '订单管理', icon: '📦' },
  { path: '/admin/designs', label: '设计稿', icon: '🎨' },
  { path: '/admin/templates', label: '模板管理', icon: '🧩' },
];

function logout() {
  localStorage.removeItem('paji_token');
  localStorage.removeItem('paji_role');
  localStorage.removeItem('paji_username');
  router.push('/admin/login');
}
</script>

<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="sidebar-brand">
        <span class="logo">PAJI</span>
        <span>运营后台</span>
      </div>
      <nav>
        <router-link v-for="m in menus" :key="m.path" :to="m.path" class="nav-item">
          <span>{{ m.icon }}</span> {{ m.label }}
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <p>{{ username }}</p>
        <button type="button" class="btn btn-ghost btn-block" @click="logout">退出</button>
        <router-link to="/" class="back-link">← 定制工坊</router-link>
      </div>
    </aside>
    <main class="admin-main">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}
.admin-sidebar {
  width: 220px;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 1rem 0;
}
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1rem 1rem;
  font-weight: 600;
  border-bottom: 1px solid var(--border);
  margin-bottom: 0.5rem;
}
.sidebar-brand .logo {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  font-size: 0.65rem;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1rem;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.9rem;
  transition: all 0.15s;
}
.nav-item:hover, .nav-item.router-link-active {
  color: var(--text);
  background: rgba(255, 107, 157, 0.1);
  border-right: 3px solid var(--accent);
}
.sidebar-footer {
  margin-top: auto;
  padding: 1rem;
  border-top: 1px solid var(--border);
}
.sidebar-footer p {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}
.back-link {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.78rem;
  color: var(--text-muted);
  text-decoration: none;
}
.admin-main {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}
</style>
