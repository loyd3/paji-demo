<script setup>
import { onMounted, ref } from 'vue';
import { adminApi } from '../../api/index.js';

const designs = ref([]);

onMounted(async () => {
  const res = await adminApi.designs();
  designs.value = res.data || [];
});
</script>

<template>
  <div>
    <h1 class="page-title">设计稿管理</h1>
    <div class="design-grid">
      <div v-for="d in designs" :key="d.designId" class="design-card">
        <div class="design-thumb">
          <img v-if="d.previewImage" :src="d.previewImage" alt="" />
          <span v-else>无预览</span>
        </div>
        <div class="design-info">
          <strong>{{ d.title || '未命名' }}</strong>
          <p>{{ d.productType === 'badge' ? '吧唧' : '立牌' }} · 用户 #{{ d.userId }}</p>
          <time>{{ d.createTime?.replace('T', ' ').slice(0, 16) }}</time>
        </div>
      </div>
      <p v-if="!designs.length" class="empty">暂无设计稿</p>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.4rem; margin-bottom: 1.25rem; }
.design-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}
.design-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
}
.design-thumb {
  aspect-ratio: 1;
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.design-thumb img { width: 100%; height: 100%; object-fit: cover; }
.design-info { padding: 0.75rem; font-size: 0.82rem; }
.design-info p { color: var(--text-muted); margin: 0.25rem 0; }
.design-info time { font-size: 0.72rem; color: var(--text-muted); }
.empty { color: var(--text-muted); }
</style>
