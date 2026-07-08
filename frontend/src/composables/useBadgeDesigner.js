import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { BADGE_CONFIG } from '../config.js';
import { BadgeCanvas } from '../core/BadgeCanvas.js';
import { isTextObject } from '../utils/fabric.js';
import { rgbToHex } from '../utils/color.js';

export function useBadgeDesigner() {
  const canvasRef = ref(null);
  const sceneRef = ref(null);

  const badgeCanvas = shallowRef(null);
  const scene3d = shallowRef(null);

  const productType = ref('badge');
  const sizeId = ref('58');
  const bgColor = ref(BADGE_CONFIG.defaultBackground);
  const finishId = ref('matte');
  const quantity = ref(1);

  const selectedObject = shallowRef(null);
  const isTextSelected = computed(() => isTextObject(selectedObject.value));

  const textContent = ref('');
  const textSize = ref(36);
  const textColor = ref('#ffffff');
  const textFont = ref('ZCOOL KuaiLe');

  const previewUrl = ref('');
  const activeTab = ref('design');
  const tipIndex = ref(0);
  const scene3dAutoRotate = ref(true);

  let designDebounce = null;

  function initCanvas() {
    if (!canvasRef.value || badgeCanvas.value) return;

    const designer = new BadgeCanvas(canvasRef.value, {
      backgroundColor: bgColor.value,
    });

    designer.setDisplaySize(BADGE_CONFIG.defaultDisplaySize);
    designer.bindDeleteKey();

    designer.onSelectionChange((obj) => {
      selectedObject.value = obj;
      if (isTextObject(obj)) {
        textContent.value = obj.text || '';
        textSize.value = Math.round(obj.fontSize || 36);
        textColor.value = rgbToHex(obj.fill);
        textFont.value = obj.fontFamily || 'ZCOOL KuaiLe';
      }
    });

    designer.onDesignChange(() => {
      clearTimeout(designDebounce);
      designDebounce = setTimeout(syncPreview, 280);
    });

    badgeCanvas.value = designer;
    syncPreview();
  }

  async function waitForSceneSize(el, tries = 12) {
    for (let i = 0; i < tries; i += 1) {
      const { width, height } = el.getBoundingClientRect();
      if (width > 8 && height > 8) return true;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return false;
  }

  async function initScene() {
    if (!sceneRef.value) return;

    await waitForSceneSize(sceneRef.value);

    if (!scene3d.value) {
      const { BadgeScene3D } = await import('../core/BadgeScene3D.js');
      scene3d.value = new BadgeScene3D(sceneRef.value);
      scene3d.value.setProductType(productType.value);
    }

    scene3d.value.resize();
    if (previewUrl.value) scene3d.value.updateTexture(previewUrl.value);
  }

  function syncPreview() {
    if (!badgeCanvas.value) return;
    previewUrl.value = badgeCanvas.value.exportPng();
    scene3d.value?.updateTexture(previewUrl.value);
  }

  function getTextStyles() {
    return {
      fontSize: textSize.value,
      fill: textColor.value,
      fontFamily: textFont.value,
    };
  }

  function addText(content) {
    badgeCanvas.value?.addText({ content, ...getTextStyles() });
  }

  function updateSelectedText(prop, value) {
    const obj = selectedObject.value;
    if (!isTextObject(obj)) return;
    obj.set(prop, value);
    badgeCanvas.value?.render();
  }

  watch(textContent, (v) => updateSelectedText('text', v));
  watch(textSize, (v) => updateSelectedText('fontSize', Number(v)));
  watch(textColor, (v) => updateSelectedText('fill', v));
  watch(textFont, (v) => updateSelectedText('fontFamily', v));

  watch(bgColor, (v) => badgeCanvas.value?.setBackgroundColor(v));

  watch(productType, (v) => {
    badgeCanvas.value?.setProductType(v);
    scene3d.value?.setProductType(v);
  });

  watch(sizeId, (id) => {
    const map = { '32': 320, '58': 400, '75': 500 };
    badgeCanvas.value?.setDisplaySize(map[id] ?? 400);
  });

  watch(activeTab, async (tab) => {
    if (tab === 'flat' || tab === 'preview') {
      syncPreview();
    }
    if (tab === 'preview') {
      // 等 v-show 切到可见 + 布局完成后再挂载，避免移动端 0 尺寸黑屏
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => setTimeout(r, 80));
      await initScene();
      scene3d.value?.setAutoRotate(scene3dAutoRotate.value);
      // 再补一次 resize，规避地址栏伸缩 / sticky 底栏导致的尺寸变化
      await new Promise((r) => setTimeout(r, 120));
      scene3d.value?.resize();
      scene3d.value?.updateTexture(previewUrl.value);
    }
    if (tab === 'design') tipIndex.value = (tipIndex.value + 1) % 4;
  });

  function toggleScene3dAutoRotate() {
    scene3dAutoRotate.value = scene3d.value?.toggleAutoRotate() ?? !scene3dAutoRotate.value;
  }

  function resetScene3d() {
    scene3d.value?.resetView();
  }

  function flipScene3dH() {
    scene3d.value?.flipHorizontal();
  }

  function flipScene3dV() {
    scene3d.value?.flipVertical();
  }

  onMounted(() => {
    initCanvas();
    setInterval(() => {
      tipIndex.value = (tipIndex.value + 1) % 4;
    }, 6000);
  });

  onUnmounted(() => {
    clearTimeout(designDebounce);
    badgeCanvas.value?.dispose();
    scene3d.value?.dispose();
  });

  return {
    canvasRef,
    sceneRef,
    badgeCanvas,
    productType,
    sizeId,
    bgColor,
    finishId,
    quantity,
    selectedObject,
    isTextSelected,
    textContent,
    textSize,
    textColor,
    textFont,
    previewUrl,
    activeTab,
    tipIndex,
    scene3dAutoRotate,
    syncPreview,
    getTextStyles,
    addText,
    toggleScene3dAutoRotate,
    resetScene3d,
    flipScene3dH,
    flipScene3dV,
  };
}
