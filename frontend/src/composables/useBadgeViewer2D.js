import { computed, onUnmounted, ref } from 'vue';

/** 平面谷子查看：CSS 3D 旋转 + 翻转 */
export function useBadgeViewer2D() {
  const rotX = ref(-8);
  const rotY = ref(0);
  const flipH = ref(1);
  const flipV = ref(1);
  const isDragging = ref(false);

  let lastX = 0;
  let lastY = 0;
  let pointerId = null;

  const planeStyle = computed(() => ({
    transform: `rotateX(${rotX.value}deg) rotateY(${rotY.value}deg) scaleX(${flipH.value}) scaleY(${flipV.value})`,
  }));

  function onPointerDown(e) {
    if (e.button !== 0) return;
    isDragging.value = true;
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!isDragging.value || e.pointerId !== pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY.value += dx * 0.45;
    rotX.value = Math.max(-80, Math.min(80, rotX.value - dy * 0.45));
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onPointerUp(e) {
    if (e.pointerId !== pointerId) return;
    isDragging.value = false;
    pointerId = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }

  function resetView() {
    rotX.value = -8;
    rotY.value = 0;
    flipH.value = 1;
    flipV.value = 1;
  }

  function flipHorizontal() {
    flipH.value *= -1;
  }

  function flipVertical() {
    flipV.value *= -1;
  }

  onUnmounted(() => {
    isDragging.value = false;
    pointerId = null;
  });

  return {
    planeStyle,
    isDragging,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    resetView,
    flipHorizontal,
    flipVertical,
  };
}
