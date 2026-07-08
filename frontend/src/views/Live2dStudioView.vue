<script setup>
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import MascotGuide from '../components/MascotGuide.vue';
import MobileTabBar from '../components/MobileTabBar.vue';
import MobileHeaderActions from '../components/MobileHeaderActions.vue';
import { useLive2dStudio } from '../composables/useLive2dStudio.js';
import { useBreakpoint } from '../composables/useBreakpoint.js';

const router = useRouter();
const studio = useLive2dStudio();
const { isMobile } = useBreakpoint();
const {
  stageRef,
  loading,
  loadError,
  tipIndex,
  tips,
  presets,
  stageBgs,
  presetId,
  motions,
  expressions,
  activeMotion,
  activeExpression,
  paramValues,
  availableParams,
  followPointer,
  breathEnabled,
  zoom,
  stageBg,
  customModelUrl,
  configJson,
  loadPreset,
  loadCustomUrl,
  setParam,
  resetParams,
  playMotion,
  applyExpression,
  clearExpression,
  randomExpression,
  onStagePointerMove,
  setZoom,
  applyStageBg,
  nudgeModel,
  resetView,
  captureScreenshot,
  saveToLocal,
  loadFromLocal,
  downloadConfig,
  importConfigText,
  refreshStage,
} = studio;

const toast = ref('');
const mobileTab = ref('stage');
const importText = ref('');
const configFileRef = ref(null);

const mobileTabs = [
  { id: 'stage', label: '预览', icon: '👁' },
  { id: 'tools', label: '形象', icon: '🎭' },
  { id: 'params', label: '参数', icon: '🎚' },
  { id: 'config', label: '配置', icon: '📋' },
];

watch(mobileTab, (tab) => {
  if (tab === 'stage') {
    requestAnimationFrame(() => {
      refreshStage();
      setTimeout(() => refreshStage(), 120);
    });
  }
});

watch(isMobile, () => {
  requestAnimationFrame(() => refreshStage());
});

function showToast(msg) {
  toast.value = msg;
  setTimeout(() => { toast.value = ''; }, 2500);
}

function goDesigner() {
  // 强制走命名路由，避免 SPA history / 相对路径卡住
  router.push({ name: 'designer' }).catch(() => {
    window.location.assign('/');
  });
}

function onSave() {
  saveToLocal();
  showToast('配置已保存到浏览器本地 ♡');
}

async function onRestore() {
  if (await loadFromLocal()) showToast('已恢复上次配置');
  else showToast('暂无本地配置');
}

function copyConfig() {
  navigator.clipboard?.writeText(configJson.value).then(() => {
    showToast('配置 JSON 已复制');
  });
}

async function onLoadCustom() {
  const ok = await loadCustomUrl();
  showToast(ok ? '自定义模型已加载' : '自定义模型加载失败');
}

async function onImportPaste() {
  const ok = await importConfigText(importText.value);
  showToast(ok ? '已导入配置' : '配置 JSON 格式不正确');
}

function onImportFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const ok = await importConfigText(String(reader.result || ''));
    showToast(ok ? '已导入配置文件' : '配置文件无效');
  };
  reader.readAsText(file);
  e.target.value = '';
}

function onScreenshot() {
  const ok = captureScreenshot();
  showToast(ok ? '已导出舞台截图 PNG' : '截图失败');
}

const showStage = (panel) => !isMobile.value || mobileTab.value === panel;
</script>

<template>
  <div class="app live2d-app">
    <header class="header">
      <button type="button" class="header-brand header-brand-link" @click="goDesigner">
        <span class="logo">L2D</span>
        <div>
          <h1>Live2D 形象工坊</h1>
          <p>形象装配 · 动作预览 · 参数调节 · 配置导出</p>
        </div>
      </button>
      <div class="header-actions header-actions--desktop">
        <button type="button" class="btn btn-ghost" @click="goDesigner">← 谷子设计</button>
        <button type="button" class="btn btn-ghost" @click="onRestore">恢复配置</button>
        <button type="button" class="btn btn-ghost" @click="onSave">保存配置</button>
        <button type="button" class="btn btn-ghost" @click="onScreenshot">截图</button>
        <button type="button" class="btn btn-primary" @click="downloadConfig">导出 JSON</button>
      </div>
      <MobileHeaderActions class="header-actions--mobile">
        <button type="button" class="btn btn-ghost btn-compact" @click="goDesigner">← 返回</button>
        <button type="button" class="btn btn-primary btn-compact" @click="downloadConfig">导出</button>
        <template #menu="{ close }">
          <button type="button" class="mobile-menu-item" @click="goDesigner(); close()">← 谷子设计</button>
          <button type="button" class="mobile-menu-item" @click="onRestore(); close()">恢复配置</button>
          <button type="button" class="mobile-menu-item" @click="onSave(); close()">保存配置</button>
          <button type="button" class="mobile-menu-item" @click="onScreenshot(); close()">截图 PNG</button>
          <button type="button" class="mobile-menu-item" @click="copyConfig(); close()">复制 JSON</button>
        </template>
      </MobileHeaderActions>
    </header>

    <MascotGuide :tip="tips[tipIndex]" :compact="isMobile" />

    <main class="live2d-workspace">
      <aside v-show="showStage('tools')" class="panel panel-tools">
        <section class="tool-section">
          <h2>形象库</h2>
          <p class="section-hint">官方 Sample 模型，可随时切换</p>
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
          <h2>自定义模型 URL</h2>
          <p class="section-hint">粘贴可公开访问的 .model3.json 地址</p>
          <label class="field">
            <span>模型地址</span>
            <input v-model="customModelUrl" type="url" placeholder="https://.../Xxx.model3.json" />
          </label>
          <button type="button" class="btn btn-block btn-secondary" @click="onLoadCustom">加载自定义模型</button>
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
            <button type="button" class="chip" @click="randomExpression">随机表情</button>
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
          <label class="toggle-row">
            <input v-model="breathEnabled" type="checkbox" />
            <span>自动呼吸动画</span>
          </label>
          <p class="section-hint">点身体触发 Tap；点头切换随机表情</p>
        </section>
      </aside>

      <div v-show="showStage('stage')" class="live2d-stage-area">
        <div class="live2d-stage-toolbar">
          <button type="button" class="btn btn-ghost btn-sm" @click="setZoom(Math.max(0.45, zoom - 0.1))">−</button>
          <input
            :value="zoom"
            class="live2d-zoom"
            type="range"
            min="0.45"
            max="2.4"
            step="0.05"
            @input="setZoom(Number($event.target.value))"
          />
          <button type="button" class="btn btn-ghost btn-sm" @click="setZoom(Math.min(2.4, zoom + 0.1))">+</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="nudgeModel(-20, 0)">←</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="nudgeModel(20, 0)">→</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="resetView">复位</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="onScreenshot">截图</button>
        </div>

        <div class="live2d-bg-row">
          <button
            v-for="bg in stageBgs"
            :key="bg.id"
            type="button"
            class="live2d-bg-chip"
            :class="{ active: stageBg === bg.value }"
            :style="{ '--chip-bg': bg.value === 'transparent' ? '#333' : bg.value }"
            @click="applyStageBg(bg.value)"
          >
            {{ bg.label }}
          </button>
        </div>

        <div
          ref="stageRef"
          class="live2d-stage"
          @pointermove="onStagePointerMove"
          @pointerdown="onStagePointerMove"
        >
          <div class="live2d-canvas-host" aria-hidden="true"></div>
          <div v-if="loading" class="live2d-overlay">
            <span class="live2d-spinner" />
            <p>加载模型中…</p>
          </div>
          <div v-else-if="loadError" class="live2d-overlay live2d-overlay--error">
            <p>{{ loadError }}</p>
            <button type="button" class="btn btn-secondary" @click="loadPreset(presetId === 'custom' ? 'haru' : presetId)">重试</button>
          </div>
        </div>
        <p class="canvas-caption">
          {{ isMobile ? '手指滑动跟眼 · 点身体/头触发互动' : '拖拽移动鼠标跟眼 · 点身体/头触发互动' }}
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
            <button type="button" class="btn btn-block btn-ghost" style="margin-top:0.5rem" @click="onScreenshot">导出舞台截图</button>
          </section>

          <section class="tool-section">
            <h2>导入配置</h2>
            <textarea
              v-model="importText"
              class="live2d-import-area"
              rows="6"
              placeholder="粘贴 paji-live2d JSON 配置…"
            />
            <button type="button" class="btn btn-block btn-secondary" @click="onImportPaste">从文本导入</button>
            <label class="btn btn-block btn-ghost file-label" style="margin-top:0.5rem">
              <input ref="configFileRef" type="file" accept="application/json,.json" hidden @change="onImportFile" />
              从文件导入
            </label>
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
.header-brand-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
  min-width: 0;
  flex: 1;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  text-align: left;
  font: inherit;
}

.header-brand-link:hover .logo {
  transform: scale(1.05);
}

.header-brand-link .logo {
  transition: transform 0.15s ease;
}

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

.live2d-stage-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 720px;
  margin-bottom: 0.45rem;
}

.live2d-zoom {
  width: min(140px, 30vw);
  accent-color: var(--accent);
}

.live2d-bg-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  justify-content: center;
  margin-bottom: 0.55rem;
}

.live2d-bg-chip {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 0.28rem 0.7rem;
  font-size: 0.72rem;
  color: var(--text);
  background: color-mix(in srgb, var(--chip-bg) 70%, #000 30%);
  cursor: pointer;
  font-family: inherit;
}

.live2d-bg-chip.active {
  border-color: var(--accent);
  box-shadow: var(--glow);
}

.live2d-import-area {
  width: 100%;
  min-height: 120px;
  margin-bottom: 0.55rem;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: #120c1c;
  color: #e9d5ff;
  padding: 0.65rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  resize: vertical;
}
</style>
