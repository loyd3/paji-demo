<script setup>
import { ref } from 'vue';
import { authApi } from '../api/index.js';
import PasswordInput from './PasswordInput.vue';

const emit = defineEmits(['success']);
const model = defineModel({ type: Boolean, default: false });

const username = ref('otaku');
const password = ref('123456');
const loading = ref(false);
const error = ref('');

async function submit() {
  loading.value = true;
  error.value = '';
  try {
    const res = await authApi.login(username.value, password.value);
    localStorage.setItem('paji_token', res.data.token);
    localStorage.setItem('paji_role', res.data.role);
    localStorage.setItem('paji_username', res.data.username);
    model.value = false;
    emit('success', res.data);
  } catch (e) {
    error.value = e.message || '登录失败，请确认后端已启动';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div v-if="model" class="modal-overlay" @click.self="model = false">
    <div class="modal-card">
      <h3>登录后继续</h3>
      <p class="modal-hint">演示账号：otaku / 123456（用户）· admin / 123456（运营）</p>
      <label class="field"><span>用户名</span>
        <div class="text-input-wrap">
          <input v-model="username" type="text" class="modal-text-input" placeholder="otaku / admin" />
        </div>
      </label>
      <label class="field"><span>密码</span>
        <PasswordInput v-model="password" placeholder="123456" />
      </label>
      <p v-if="error" class="error-msg">{{ error }}</p>
      <button type="button" class="btn btn-primary btn-block" :disabled="loading" @click="submit">
        {{ loading ? '登录中…' : '登录' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal-card {
  width: min(90%, 360px);
  padding: 1.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
}
.modal-card h3 { margin-bottom: 0.5rem; }
.modal-hint { font-size: 0.75rem; color: var(--text-muted); margin-bottom: 1rem; }
.error-msg { color: var(--danger); font-size: 0.8rem; margin-bottom: 0.5rem; }

.text-input-wrap {
  display: flex;
  align-items: center;
  height: 42px;
  padding: 0 0.75rem;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.text-input-wrap:focus-within {
  border-color: var(--accent-2);
  box-shadow: 0 0 0 3px rgba(192, 132, 252, 0.18);
}

.modal-text-input {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
  outline: none;
}

.modal-text-input::placeholder {
  color: var(--text-muted);
  opacity: 0.65;
}
</style>
