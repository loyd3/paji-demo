<script setup>
import { ref, watch } from 'vue';
import MascotGuide from '../components/MascotGuide.vue';
import MobileTabBar from '../components/MobileTabBar.vue';
import MobileHeaderActions from '../components/MobileHeaderActions.vue';
import { useLive2dStudio } from '../composables/useLive2dStudio.js';
import { useBreakpoint } from '../composables/useBreakpoint.js';

const studio = useLive2dStudio();
const { isMobile } = useBreakpoint();
const {
  stageRef,
  loading,
  loadError,
  tipIndex,
  tips,
  presets,
  presetId,
  motions,
  expressions,
  activeMotion,
  activeExpression,
  paramValues,
  availableParams,
  followPointer,
  configJson,
  loadPreset,
  setParam,
  resetParams,
  playMotion,
  applyExpression,
  clearExpression,
  onStagePointerMove,
  saveToLocal,
  loadFromLocal,
  downloadConfig,
} = studio;

const toast = ref('');
const mobileTab = ref('stage');

const mobileTabs = [
  { id: 'stage', label: '预览', icon: '👁' },
  { id: 'tools', label: '形象', icon: '🎭' },
  { id: 'params', label: '参数', icon: '🎚' },
  { id: 'config', label: '配置', icon: '📋' },
];

watch(mobileTab, (tab) => {
  if (tab === 'stage') {
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }
});

function showToast(msg) {
  toast.value = msg;
  setTimeout(() => { toast.value = ''; }, 2500);
}

function onSave() {
  saveToLocal();
  showToast('配置已保存到浏览器本地 ♡');
}

function onRestore() {
  if (loadFromLocal()) showToast('已恢复上次配置');
  else showToast('暂无本地配置');
}

function copyConfig() {
  navigator.clipboard?.writeText(configJson.value).then(() => {
    showToast('配置 JSON 已复制');
  });
}

const showStage = (panel) => !isMobile.value || mobileTab.value === panel;
</script>

<template>
  <div class="app live2d-app">
    <header class="header">
      <div class="header-brand">
        <span class="logo">L2D</span>
        <div>
          <h1>Live2D 形象工坊</h1>
          <p>形象装配 · 动作预览 · 参数调节 · 配置导出</p>
        </div>
      </div>
      <div class="header-actions header-actions--desktop">
        <router-link to="/" class="btn btn-ghost">← 谷子设计</router-link>
        <button type="button" class="btn btn-ghost" @click="onRestore">恢复配置</button>
        <button type="button" class="btn btn-ghost" @click="onSave">保存配置</button>
        <button type="button" class="btn btn-primary" @click="downloadConfig">导出 JSON</button>
      </div>
      <MobileHeaderActions class="header-actions--mobile">
        <button type="button" class="btn btn-primary btn-compact" @click="downloadConfig">导出</button>
        <template #menu="{ close }">
          <router-link to="/" class="mobile-menu-item" @click="close">← 谷子设计</router-link>
          <button type="button" class="mobile-menu-item" @click="onRestore(); close()">恢复配置</button>
          <button type="button" class="mobile-menu-item" @click="onSave(); close()">保存配置</button>
          <button type="button" class="mobile-menu-item" @click="copyConfig(); close()">复制 JSON</button>
        </template>
      </MobileHeaderActions>
    </header>

    <MascotGuide :tip="tips[tipIndex]" :compact="isMobile" />

    <main class="live2d-workspace">
      <aside v-show="showStage('tools')" class="panel panel-tools">
        <section class="tool-section">
          <h2>形象库</h2>
          <p class="section-hint">选择预设模型（Cubism 官方 Sample）</p>
          <div class="live2d-preset-grid">
            <button
              v-for="p in presets"
              :key="p.id"
              type="button"
              class="live2d-preset-card"
              :class="{ active: presetId === p.id }"
              @click="loadPreset(p.id)"
            >
              <img :src="p.thumb" :alt="p.name" loading="lazy" />
              <div class="live2d-preset-meta">
                <strong>{{ p.name }}</strong>
                <small>{{ p.desc }}</small>
              </div>
            </button>
          </div>
        </section>

        <section class="tool-section">
          <h2>动作 Motion</h2>
          <div v-if="motions.length" class="chip-group chip-group--scroll">
            <button
              v-for="m in motions"
              :key="m.group"
              type="button"
              class="chip"
              :class="{ active: activeMotion === m.group }"
              @click="playMotion(m.group)"
            >
              {{ m.group }}
              <small v-if="m.count > 1">×{{ m.count }}</small>
            </button>
          </div>
          <p v-else class="section-hint">加载模型后显示动作列表</p>
        </section>

        <section class="tool-section">
          <h2>表情 Expression</h2>
          <div v-if="expressions.length" class="chip-group chip-group--scroll">
            <button
              v-for="exp in expressions"
              :key="exp"
              type="button"
              class="chip"
              :class="{ active: activeExpression === exp }"
              @click="applyExpression(exp)"
            >
              {{ exp }}
            </button>
            <button
              v-if="activeExpression"
              type="button"
              class="chip"
              @click="clearExpression"
            >
              清除表情
            </button>
          </div>
          <p v-else class="section-hint">该模型暂无表情预设</p>
        </section>

        <section class="tool-section">
          <h2>交互</h2>
          <label class="toggle-row">
            <input v-model="followPointer" type="checkbox" />
            <span>{{ isMobile ? '触摸跟随视线' : '鼠标跟随视线' }}</span>
          </label>
          <p class="section-hint">点击角色身体区域可触发 Tap 动作</p>
        </section>
      </aside>

      <div v-show="showStage('stage')" class="live2d-stage-area">
        <div
          ref="stageRef"
          class="live2d-stage"
          @pointermove="onStagePointerMove"
        >
          <div v-if="loading" class="live2d-overlay">
            <span class="live2d-spinner" />
            <p>加载模型中…</p>
          </div>
          <div v-else-if="loadError" class="live2d-overlay live2d-overlay--error">
            <p>{{ loadError }}</p>
            <button type="button" class="btn btn-secondary" @click="loadPreset(presetId)">重试</button>
          </div>
        </div>
        <p class="canvas-caption">
          {{ isMobile ? '手指滑动跟眼 · 点击身体触发动作' : '拖拽移动鼠标跟眼 · 点击身体触发动作' }}
        </p>
      </div>

      <aside v-show="showStage('params') || showStage('config')" class="panel panel-live2d-config">
        <template v-if="showStage('params')">
          <section class="tool-section">
            <h2>参数调节</h2>
            <button type="button" class="btn btn-ghost btn-block" style="margin-bottom:0.6rem" @click="resetParams">
              重置参数
            </button>
            <label
              v-for="param in availableParams"
              :key="param.id"
              class="field"
            >
              <span>{{ param.label }} {{ paramValues[param.id]?.toFixed?.(2) ?? paramValues[param.id] }}</span>
              <input
                :value="paramValues[param.id]"
                type="range"
                :min="param.min"
                :max="param.max"
                :step="param.step"
                @input="setParam(param.id, Number($event.target.value))"
              />
            </label>
          </section>
        </template>

        <template v-if="showStage('config')">
          <section class="tool-section">
            <h2>配置预览</h2>
            <p class="section-hint">导出后可用于商品详情 / H5 嵌入</p>
            <pre class="live2d-config-pre">{{ configJson || '{\n  "loading": true\n}' }}</pre>
            <button type="button" class="btn btn-block btn-secondary" @click="copyConfig">复制 JSON</button>
            <button type="button" class="btn btn-block btn-primary" style="margin-top:0.5rem" @click="downloadConfig">导出 JSON 文件</button>
          </section>

          <section class="tool-section live2d-roadmap mobile-only-hide">
            <h2>后续扩展</h2>
            <ul>
              <li>上传 .model3.json 模型包</li>
              <li>简易动作时间轴关键帧</li>
              <li>与吧唧设计稿配件联动</li>
              <li>后端存库 + 管理审核</li>
            </ul>
          </section>
        </template>
      </aside>
    </main>

    <MobileTabBar v-if="isMobile" v-model="mobileTab" :tabs="mobileTabs" />

    <Transition name="toast">
      <div v-if="toast" class="cart-toast">{{ toast }}</div>
    </Transition>
  </div>
</template>

<style scoped>
.section-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.toggle-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  cursor: pointer;
  min-height: 44px;
}

.toggle-row input {
  accent-color: var(--accent);
  width: 18px;
  height: 18px;
}

.live2d-roadmap ul {
  font-size: 0.78rem;
  color: var(--text-muted);
  padding-left: 1.1rem;
  line-height: 1.6;
}

.live2d-roadmap li + li {
  margin-top: 0.25rem;
}
</style>
