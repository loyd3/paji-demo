import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { Live2dPlayer } from '../core/Live2dPlayer.js';
import { LIVE2D_PARAM_DEFS, LIVE2D_PRESETS, LIVE2D_TIPS } from '../config/live2d.js';

const STORAGE_KEY = 'paji_live2d_config';

export function useLive2dStudio() {
  const stageRef = ref(null);
  const player = shallowRef(null);

  const loading = ref(false);
  const loadError = ref('');
  const tipIndex = ref(0);

  const presetId = ref(LIVE2D_PRESETS[0].id);
  const preset = computed(() => LIVE2D_PRESETS.find((p) => p.id === presetId.value) ?? LIVE2D_PRESETS[0]);

  const motions = ref([]);
  const expressions = ref([]);
  const activeMotion = ref('');
  const activeExpression = ref('');

  const paramValues = ref(
    Object.fromEntries(LIVE2D_PARAM_DEFS.map((p) => [p.id, p.default])),
  );

  const followPointer = ref(true);
  const configJson = ref('');

  const availableParams = computed(() =>
    LIVE2D_PARAM_DEFS.filter((p) => !player.value || player.value.hasParam(p.id)),
  );

  let tipTimer = null;

  async function initStage() {
    if (!stageRef.value) return;
    const p = new Live2dPlayer(stageRef.value);
    await p.init();
    player.value = p;

    p.on('live2d:hit', (hitAreas) => {
      if (hitAreas?.includes('Body') || hitAreas?.includes('body')) {
        playMotion(preset.value.tapMotion);
      }
    });

    await loadPreset(presetId.value);
  }

  async function loadPreset(id) {
    const target = LIVE2D_PRESETS.find((p) => p.id === id);
    if (!target || !player.value) return;

    loading.value = true;
    loadError.value = '';
    presetId.value = id;

    try {
      await player.value.loadModel(target.modelUrl, { autoInteract: false });
      const manifest = player.value.getManifest();
      motions.value = manifest.motions;
      expressions.value = manifest.expressions;

      activeMotion.value = target.defaultMotion;
      activeExpression.value = '';
      resetParams();
      playMotion(target.defaultMotion);
      syncConfigPreview();
    } catch (e) {
      loadError.value = '模型加载失败，请检查网络或稍后重试';
      console.error(e);
    } finally {
      loading.value = false;
    }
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

  function onStagePointerMove(e) {
    if (!followPointer.value || !player.value) return;
    player.value.followPointer(e.clientX, e.clientY);
    paramValues.value.ParamAngleX = player.value.getParam('ParamAngleX');
    paramValues.value.ParamAngleY = player.value.getParam('ParamAngleY');
    paramValues.value.ParamBodyAngleX = player.value.getParam('ParamBodyAngleX');
  }

  function buildConfig() {
    return {
      version: 1,
      presetId: presetId.value,
      modelUrl: preset.value.modelUrl,
      defaultMotion: activeMotion.value,
      tapMotion: preset.value.tapMotion,
      expression: activeExpression.value || null,
      params: { ...paramValues.value },
      followPointer: followPointer.value,
      savedAt: new Date().toISOString(),
    };
  }

  function syncConfigPreview() {
    configJson.value = JSON.stringify(buildConfig(), null, 2);
  }

  function saveToLocal() {
    localStorage.setItem(STORAGE_KEY, configJson.value);
    return true;
  }

  function loadFromLocal() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    try {
      const cfg = JSON.parse(raw);
      if (cfg.presetId) presetId.value = cfg.presetId;
      if (cfg.params) {
        for (const [k, v] of Object.entries(cfg.params)) {
          setParam(k, v);
        }
      }
      if (cfg.expression) applyExpression(cfg.expression);
      if (cfg.defaultMotion) playMotion(cfg.defaultMotion);
      followPointer.value = cfg.followPointer ?? true;
      syncConfigPreview();
      return true;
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

  watch(followPointer, syncConfigPreview);

  onMounted(() => {
    initStage();
    tipTimer = setInterval(() => {
      tipIndex.value = (tipIndex.value + 1) % LIVE2D_TIPS.length;
    }, 5000);
  });

  onBeforeUnmount(() => {
    clearInterval(tipTimer);
    player.value?.destroy();
    player.value = null;
  });

  return {
    stageRef,
    loading,
    loadError,
    tipIndex,
    tips: LIVE2D_TIPS,
    presets: LIVE2D_PRESETS,
    presetId,
    preset,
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
    syncConfigPreview,
  };
}
