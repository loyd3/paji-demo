<script setup>
import { onMounted, ref } from 'vue';
import { adminApi } from '../../api/index.js';

const templates = ref([]);
const form = ref({ name: '', bgColor: '#ffb7d5', textColor: '#ffffff', sampleText: '', sortOrder: 0 });
const showForm = ref(false);

onMounted(load);

async function load() {
  const res = await adminApi.templates();
  templates.value = res.data || [];
}

async function save() {
  if (form.value.templateId) {
    await adminApi.updateTemplate(form.value.templateId, form.value);
  } else {
    await adminApi.addTemplate({ ...form.value, status: '0' });
  }
  showForm.value = false;
  form.value = { name: '', bgColor: '#ffb7d5', textColor: '#ffffff', sampleText: '', sortOrder: 0 };
  await load();
}

function edit(t) {
  form.value = { ...t };
  showForm.value = true;
}

async function remove(id) {
  if (confirm('确认删除？')) {
    await adminApi.deleteTemplate(id);
    await load();
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">模板管理</h1>
      <button type="button" class="btn btn-primary" @click="showForm = true; form = { name: '', bgColor: '#ffb7d5', textColor: '#fff', sampleText: '', sortOrder: 0 }">
        + 新增模板
      </button>
    </div>

    <div v-if="showForm" class="form-card">
      <label class="field"><span>名称</span><input v-model="form.name" /></label>
      <label class="field"><span>背景色</span><input v-model="form.bgColor" type="color" /></label>
      <label class="field"><span>文字色</span><input v-model="form.textColor" type="color" /></label>
      <label class="field"><span>示例文字</span><input v-model="form.sampleText" /></label>
      <label class="field"><span>排序</span><input v-model.number="form.sortOrder" type="number" /></label>
      <div class="form-actions">
        <button type="button" class="btn btn-primary" @click="save">保存</button>
        <button type="button" class="btn btn-ghost" @click="showForm = false">取消</button>
      </div>
    </div>

    <div class="template-list">
      <div v-for="t in templates" :key="t.templateId" class="tpl-row">
        <div class="tpl-preview" :style="{ background: t.bgColor, color: t.textColor }">
          {{ t.name }}
        </div>
        <div class="tpl-meta">
          <strong>{{ t.sampleText }}</strong>
          <span>排序 {{ t.sortOrder }}</span>
        </div>
        <div class="tpl-actions">
          <button type="button" class="btn btn-ghost" @click="edit(t)">编辑</button>
          <button type="button" class="btn btn-ghost btn-danger" @click="remove(t.templateId)">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
.page-title { font-size: 1.4rem; }
.form-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.75rem;
}
.form-actions { grid-column: 1 / -1; display: flex; gap: 0.5rem; }
.template-list { display: flex; flex-direction: column; gap: 0.5rem; }
.tpl-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.tpl-preview {
  width: 80px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}
.tpl-meta { flex: 1; font-size: 0.85rem; }
.tpl-meta span { display: block; color: var(--text-muted); font-size: 0.75rem; }
.tpl-actions { display: flex; gap: 0.4rem; }
</style>
