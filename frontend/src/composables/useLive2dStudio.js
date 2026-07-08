import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { Live2dPlayer } from '../core/Live2dPlayer.js';
import {
  LIVE2D_ALL_PRESETS,
  LIVE2D_PARAM_DEFS,
  LIVE2D_PRESETS,
  LIVE2D_STAGE_BGS,
  LIVE2D_TIPS,
} from '../config/live2d.js';

const STORAGE_KEY = 'paji_live2d_config';

export function useLive2dStudio() {
  const stageRef = ref(null);
  const player = shallowRef(null);

  const loading = ref(false);
  const loadError = ref('');
  const tipIndex = ref(0);

  const presetId = ref(LIVE2D_PRESETS[0].id);
  const presets = computed(() => LIVE2D_ALL_PRESETS);
  const preset = computed(() => LIVE2D_ALL_PRESETS.find((p) => p.id === presetId.value) ?? LIVE2D_PRESETS[0]);

  const motions = ref([]);
  const expressions = ref([]);
  const activeMotion = ref('');
  const activeExpression = ref('');

  const paramValues = ref(
    Object.fromEntries(LIVE2D_PARAM_DEFS.map((p) => [p.id, p.default])),
  );

  const followPointer = ref(true);
  const breathEnabled = ref(true);
  const zoom = ref(1);
  const stageBg = ref(LIVE2D_STAGE_BGS[0].value);
  const customModelUrl = ref('');
  const configJson = ref('');

  const availableParams = computed(() =>
    LIVE2D_PARAM_DEFS.filter((p) => !player.value || player.value.hasParam(p.id)),
  );

  let tipTimer = null;
  let breathTimer = null;
  let hitHandler = null;

  async function waitForStageSize(el, tries = 20) {
    for (let i = 0; i < tries; i += 1) {
      const { width, height } = el.getBoundingClientRect();
      if (width > 8 && height > 8) return true;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return false;
  }

  async function initStage() {
    if (!stageRef.value || player.value) return;

    // 等移动端布局/底栏完成后再初始化，避免 0 尺寸黑屏
    await new Promise((r) => requestAnimationFrame(r));
    await waitForStageSize(stageRef.value);

    try {
      const p = new Live2dPlayer(stageRef.value);
      await p.init();
      player.value = p;
      p.setBackground(stageBg.value);

      hitHandler = (hitAreas = []) => {
        const areas = hitAreas.map((a) => String(a).toLowerCase());
        if (areas.some((a) => a.includes('head'))) {
          randomExpression();
          return;
        }
        if (areas.some((a) => a.includes('body') || a.includes('tap'))) {
          playMotion(preset.value.tapMotion || activeMotion.value || 'Idle');
        }
      };
      p.on('live2d:hit', hitHandler);

      await loadPreset(presetId.value);
      startBreath();
      // 再补一次尺寸，规避首次 v-show / 软键盘地址栏变化
      await new Promise((r) => setTimeout(r, 80));
      p.resize();
    } catch (e) {
      loadError.value = 'Live2D 引擎初始化失败，请刷新重试';
      console.error(e);
    }
  }

  async function loadModelByUrl(url, { id = 'custom', name = '自定义模型' } = {}) {
    if (!url || !player.value) return false;

    loading.value = true;
    loadError.value = '';

    try {
      await player.value.loadModel(url, { autoInteract: false });
      const manifest = player.value.getManifest();
      motions.value = manifest.motions;
      expressions.value = manifest.expressions;

      const preferredIdle = manifest.motions.find((m) => /idle/i.test(m.group))?.group
        || manifest.motions[0]?.group
        || '';
      activeMotion.value = preferredIdle;
      activeExpression.value = '';
      resetParams();
      if (preferredIdle) playMotion(preferredIdle);
      applyStageBg(stageBg.value);
      syncConfigPreview();
      return true;
    } catch (e) {
      loadError.value = `${name} 加载失败，请检查地址或网络`;
      console.error(e);
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function loadPreset(id) {
    const target = LIVE2D_ALL_PRESETS.find((p) => p.id === id);
    if (!target || !player.value) return;

    presetId.value = id;
    customModelUrl.value = '';
    if (target.bg) stageBg.value = target.bg;

    const ok = await loadModelByUrl(target.modelUrl, { id: target.id, name: target.name });
    if (ok) {
      activeMotion.value = target.defaultMotion || activeMotion.value;
      if (target.defaultMotion) playMotion(target.defaultMotion);
    }
  }

  async function loadCustomUrl() {
    const url = customModelUrl.value.trim();
    if (!url) return false;
    if (!/^https?:\/\/.+\.model3\.json(\?.*)?$/i.test(url)) {
      loadError.value = '请输入以 .model3.json 结尾的 http(s) 地址';
      return false;
    }
    presetId.value = 'custom';
    return loadModelByUrl(url, { id: 'custom', name: '自定义模型' });
  }

  function resetParams() {
    for (const def of LIVE2D_PARAM_DEFS) {
      paramValues.value[def.id] = def.default;
      player.value?.setParam(def.id, def.default);
    }
  }

  function setParam(id, value) {
    paramValues.value[id] = value;
    player.value?.setParam(id, value);
    syncConfigPreview();
  }

  function playMotion(group, index = 0) {
    if (!group || !player.value) return;
    activeMotion.value = group;
    player.value.playMotion(group, index);
    syncConfigPreview();
  }

  function applyExpression(name) {
    if (!name || !player.value) return;
    activeExpression.value = name;
    player.value.setExpression(name);
    syncConfigPreview();
  }

  function clearExpression() {
    activeExpression.value = '';
    player.value?.setExpression('');
    syncConfigPreview();
  }

  function randomExpression() {
    if (!expressions.value.length) return;
    const pool = expressions.value.filter((e) => e !== activeExpression.value);
    const next = (pool.length ? pool : expressions.value)[
      Math.floor(Math.random() * (pool.length || expressions.value.length))
    ];
    applyExpression(next);
  }

  function onStagePointerMove(e) {
    if (!followPointer.value || !player.value) return;
    player.value.followPointer(e.clientX, e.clientY);
    paramValues.value.ParamAngleX = player.value.getParam('ParamAngleX');
    paramValues.value.ParamAngleY = player.value.getParam('ParamAngleY');
    paramValues.value.ParamBodyAngleX = player.value.getParam('ParamBodyAngleX');
  }

  function setZoom(value) {
    zoom.value = Number(value);
    player.value?.setZoom(zoom.value);
    syncConfigPreview();
  }

  function applyStageBg(value) {
    stageBg.value = value;
    player.value?.setBackground(value);
    syncConfigPreview();
  }

  function nudgeModel(dx, dy) {
    player.value?.nudge(dx, dy);
  }

  function resetView() {
    zoom.value = 1;
    player.value?.resetTransform();
    syncConfigPreview();
  }

  function startBreath() {
    stopBreath();
    breathTimer = setInterval(() => {
      if (!breathEnabled.value || !player.value) return;
      if (!player.value.hasParam('ParamBreath')) return;
      const t = Date.now() * 0.0018;
      const v = (Math.sin(t) + 1) / 2;
      paramValues.value.ParamBreath = Number(v.toFixed(2));
      player.value.setParam('ParamBreath', v);
    }, 50);
  }

  function stopBreath() {
    if (breathTimer) clearInterval(breathTimer);
    breathTimer = null;
  }

  function captureScreenshot() {
    const dataUrl = player.value?.capturePng();
    if (!dataUrl) return false;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `paji-live2d-${presetId.value}-${Date.now()}.png`;
    a.click();
    return true;
  }

  function buildConfig() {
    return {
      version: 2,
      presetId: presetId.value,
      modelUrl: presetId.value === 'custom' ? customModelUrl.value : preset.value.modelUrl,
      defaultMotion: activeMotion.value,
      tapMotion: preset.value.tapMotion || 'TapBody',
      expression: activeExpression.value || null,
      params: { ...paramValues.value },
      followPointer: followPointer.value,
      breathEnabled: breathEnabled.value,
      zoom: zoom.value,
      stageBg: stageBg.value,
      savedAt: new Date().toISOString(),
    };
  }

  function syncConfigPreview() {
    configJson.value = JSON.stringify(buildConfig(), null, 2);
  }

  async function applyConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;

    followPointer.value = cfg.followPointer ?? true;
    breathEnabled.value = cfg.breathEnabled ?? true;
    if (cfg.stageBg) applyStageBg(cfg.stageBg);
    if (cfg.zoom != null) setZoom(cfg.zoom);

    if (cfg.presetId && cfg.presetId !== 'custom') {
      await loadPreset(cfg.presetId);
    } else if (cfg.modelUrl) {
      customModelUrl.value = cfg.modelUrl;
      await loadCustomUrl();
    }

    if (cfg.params) {
      for (const [k, v] of Object.entries(cfg.params)) {
        setParam(k, v);
      }
    }
    if (cfg.expression) applyExpression(cfg.expression);
    if (cfg.defaultMotion) playMotion(cfg.defaultMotion);

    syncConfigPreview();
    return true;
  }

  function saveToLocal() {
    syncConfigPreview();
    localStorage.setItem(STORAGE_KEY, configJson.value);
    return true;
  }

  async function loadFromLocal() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    try {
      return applyConfig(JSON.parse(raw));
    } catch {
      return false;
    }
  }

  function downloadConfig() {
    syncConfigPreview();
    const blob = new Blob([configJson.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paji-live2d-${presetId.value}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importConfigText(raw) {
    try {
      const cfg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return applyConfig(cfg);
    } catch {
      return false;
    }
  }

  function refreshStage() {
    requestAnimationFrame(() => {
      player.value?.resize();
      // 若首屏初始化失败/未完成，补一次
      if (!player.value && stageRef.value) initStage();
    });
  }

  watch(followPointer, syncConfigPreview);
  watch(breathEnabled, syncConfigPreview);

  onMounted(() => {
    initStage();
    tipTimer = setInterval(() => {
      tipIndex.value = (tipIndex.value + 1) % LIVE2D_TIPS.length;
    }, 5000);
  });

  onBeforeUnmount(() => {
    clearInterval(tipTimer);
    stopBreath();
    if (player.value && hitHandler) player.value.off('live2d:hit', hitHandler);
    player.value?.destroy();
    player.value = null;
  });

  return {
    stageRef,
    loading,
    loadError,
    tipIndex,
    tips: LIVE2D_TIPS,
    presets,
    stageBgs: LIVE2D_STAGE_BGS,
    presetId,
    preset,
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
    syncConfigPreview,
  };
}
