<script setup>
defineProps({
  mode: { type: String, default: 'flat' }, // flat | 3d
  autoRotate: { type: Boolean, default: true },
});

const emit = defineEmits(['reset', 'flip-h', 'flip-v', 'toggle-auto']);
</script>

<template>
  <div class="viewer-controls">
    <button type="button" class="vc-btn" title="拖拽旋转" disabled>
      {{ mode === '3d' ? '🖱️ 拖拽旋转' : '🖱️ 拖拽旋转' }}
    </button>
    <button type="button" class="vc-btn" title="水平翻转" @click="emit('flip-h')">↔ 翻转</button>
    <button type="button" class="vc-btn" title="垂直翻转" @click="emit('flip-v')">↕ 翻转</button>
    <button type="button" class="vc-btn" title="重置视角" @click="emit('reset')">⟲ 重置</button>
    <button
      v-if="mode === '3d'"
      type="button"
      class="vc-btn"
      :class="{ active: autoRotate }"
      title="自动旋转"
      @click="emit('toggle-auto')"
    >
      {{ autoRotate ? '⏸ 停止旋转' : '▶ 自动旋转' }}
    </button>
  </div>
</template>

<style scoped>
.viewer-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  justify-content: center;
  margin-bottom: 0.75rem;
}
.vc-btn {
  padding: 0.4rem 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}
.vc-btn:hover:not(:disabled) {
  color: var(--text);
  border-color: var(--accent-2);
}
.vc-btn.active {
  color: var(--accent);
  border-color: var(--accent);
  background: rgba(255, 107, 157, 0.12);
}
.vc-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>
