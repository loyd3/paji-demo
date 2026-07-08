<script setup>
import { computed, ref } from 'vue';

const value = defineModel({ type: String, default: '' });

defineProps({
  placeholder: { type: String, default: '请输入密码' },
  autocomplete: { type: String, default: 'current-password' },
});

const visible = ref(false);
const focused = ref(false);

const inputType = computed(() => (visible.value ? 'text' : 'password'));

function toggleVisible() {
  visible.value = !visible.value;
}
</script>

<template>
  <div class="pwd-field" :class="{ focused, filled: !!value }">
    <span class="pwd-icon" aria-hidden="true">🔒</span>
    <input
      v-model="value"
      class="pwd-input"
      :type="inputType"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      @focus="focused = true"
      @blur="focused = false"
    />
    <button
      type="button"
      class="pwd-toggle"
      :title="visible ? '隐藏密码' : '显示密码'"
      :aria-label="visible ? '隐藏密码' : '显示密码'"
      tabindex="-1"
      @click="toggleVisible"
    >
      <span v-if="visible" class="eye-icon">🙈</span>
      <span v-else class="eye-icon">👁</span>
    </button>
  </div>
</template>

<style scoped>
.pwd-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.75rem 0 0.65rem;
  height: 44px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}

.pwd-field:hover {
  border-color: rgba(167, 139, 250, 0.45);
}

.pwd-field.focused {
  border-color: var(--accent-2);
  box-shadow: 0 0 0 3px rgba(192, 132, 252, 0.18);
  background: rgba(36, 24, 54, 0.95);
}

.pwd-field.filled:not(.focused) {
  border-color: rgba(167, 139, 250, 0.3);
}

.pwd-icon {
  flex-shrink: 0;
  font-size: 0.9rem;
  opacity: 0.55;
  line-height: 1;
  transition: opacity 0.2s;
}

.pwd-field.focused .pwd-icon {
  opacity: 0.9;
}

.pwd-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
  outline: none;
}

.pwd-input::placeholder {
  color: var(--text-muted);
  opacity: 0.65;
  letter-spacing: normal;
}

/* 覆盖浏览器默认密码圆点样式区域 */
.pwd-input::-ms-reveal,
.pwd-input::-ms-clear {
  display: none;
}

.pwd-toggle {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}

.pwd-toggle:hover {
  background: rgba(167, 139, 250, 0.15);
}

.pwd-toggle:active {
  transform: scale(0.92);
}

.eye-icon {
  font-size: 1rem;
  line-height: 1;
  filter: grayscale(0.2);
}
</style>
