<script setup>
import { onMounted, ref } from 'vue';
import { adminApi } from '../../api/index.js';

const stats = ref(null);
const error = ref('');

onMounted(async () => {
  try {
    const res = await adminApi.dashboard();
    stats.value = res.data;
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <div>
    <h1 class="page-title">控制台</h1>
    <p v-if="error" class="error">{{ error }}</p>
    <div v-if="stats" class="stat-grid">
      <div class="stat-card">
        <span class="stat-value">{{ stats.orderCount }}</span>
        <span class="stat-label">总订单</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.pendingOrders }}</span>
        <span class="stat-label">待处理</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.designCount }}</span>
        <span class="stat-label">设计稿</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ stats.templateCount }}</span>
        <span class="stat-label">模板数</span>
      </div>
    </div>
    <div class="info-card">
      <h2>微服务架构</h2>
      <ul>
        <li><strong>Gateway</strong> :8080 — JWT 鉴权 + 路由</li>
        <li><strong>Auth</strong> :9200 — 登录 / Token</li>
        <li><strong>Business</strong> :9201 — 设计稿 / 订单 / 商品</li>
        <li><strong>System</strong> :9202 — 运营后台 CRUD</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.4rem; margin-bottom: 1.25rem; }
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
}
.stat-value {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  color: var(--accent);
}
.stat-label { font-size: 0.8rem; color: var(--text-muted); }
.info-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1.25rem;
}
.info-card h2 { font-size: 1rem; margin-bottom: 0.75rem; }
.info-card ul { list-style: none; font-size: 0.85rem; color: var(--text-muted); }
.info-card li { padding: 0.35rem 0; }
.error { color: var(--danger); }
</style>
