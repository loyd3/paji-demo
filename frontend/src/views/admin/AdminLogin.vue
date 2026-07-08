<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authApi } from '../../api/index.js';
import PasswordInput from '../../components/PasswordInput.vue';

const router = useRouter();
const route = useRoute();
const username = ref('admin');
const password = ref('123456');
const error = ref('');
const loading = ref(false);

async function login() {
  loading.value = true;
  error.value = '';
  try {
    const res = await authApi.login(username.value, password.value);
    localStorage.setItem('paji_token', res.data.token);
    localStorage.setItem('paji_role', res.data.role);
    localStorage.setItem('paji_username', res.data.username);
    if (res.data.role === 'admin') {
      const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '';
      router.push(redirect.startsWith('/admin') ? redirect : '/admin/dashboard');
    } else {
      router.push('/');
    }
  } catch (e) {
    error.value = e.message || '登录失败，请确认后端已启动';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <span class="login-logo">PAJI</span>
        <h1>管理后台</h1>
        <p>若依风格 Spring Cloud · JWT 鉴权</p>
      </div>

      <form class="login-form" @submit.prevent="login">
        <label class="login-field">
          <span class="login-label">账号</span>
          <div class="text-input-wrap">
            <span class="input-icon" aria-hidden="true">👤</span>
            <input
              v-model="username"
              type="text"
              class="text-input"
              placeholder="admin / otaku"
              autocomplete="username"
            />
          </div>
        </label>

        <label class="login-field">
          <span class="login-label">密码</span>
          <PasswordInput v-model="password" placeholder="请输入密码" />
        </label>

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <button type="submit" class="btn btn-primary btn-block login-btn" :disabled="loading">
          {{ loading ? '登录中…' : '登 录' }}
        </button>
      </form>

      <p class="login-tip">演示账号 admin / otaku，密码均为 123456</p>
      <router-link to="/" class="back-link">← 返回定制工坊</router-link>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background:
    radial-gradient(ellipse 70% 50% at 50% 0%, rgba(192, 132, 252, 0.12), transparent),
    var(--bg);
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2rem 1.75rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow);
}

.login-header {
  text-align: center;
  margin-bottom: 1.75rem;
}

.login-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 0.75rem;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  font-family: 'ZCOOL KuaiLe', cursive;
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: var(--glow);
}

.login-header h1 {
  font-family: 'ZCOOL KuaiLe', cursive;
  font-size: 1.45rem;
  margin-bottom: 0.3rem;
}

.login-header p {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.login-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.login-label {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}

.text-input-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 44px;
  padding: 0 0.75rem 0 0.65rem;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.text-input-wrap:focus-within {
  border-color: var(--accent-2);
  box-shadow: 0 0 0 3px rgba(192, 132, 252, 0.18);
}

.input-icon {
  font-size: 0.9rem;
  opacity: 0.55;
}

.text-input {
  flex: 1;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
  outline: none;
}

.text-input::placeholder {
  color: var(--text-muted);
  opacity: 0.65;
}

.error {
  margin: -0.25rem 0 0;
  padding: 0.5rem 0.65rem;
  border-radius: 8px;
  background: rgba(251, 113, 133, 0.1);
  border: 1px solid rgba(251, 113, 133, 0.25);
  color: var(--danger);
  font-size: 0.82rem;
}

.login-btn {
  margin-top: 0.25rem;
  height: 44px;
  font-size: 0.95rem;
}

.login-tip {
  margin-top: 1rem;
  text-align: center;
  font-size: 0.72rem;
  color: var(--text-muted);
}

.back-link {
  display: block;
  margin-top: 0.75rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  text-decoration: none;
  transition: color 0.15s;
}

.back-link:hover {
  color: var(--accent);
}
</style>
