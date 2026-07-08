<script setup>
import { useBadgeViewer2D } from '../composables/useBadgeViewer2D.js';
import ViewerControls from './ViewerControls.vue';

const props = defineProps({
  imageUrl: { type: String, default: '' },
  productType: { type: String, default: 'badge' },
  sizeMm: { type: Number, default: 58 },
});

const viewer = useBadgeViewer2D();
const { planeStyle, isDragging, onPointerDown, onPointerMove, onPointerUp, resetView, flipHorizontal, flipVertical } = viewer;

defineExpose({ resetView });
</script>

<template>
  <div class="flat-viewer">
    <ViewerControls
      mode="flat"
      @reset="resetView"
      @flip-h="flipHorizontal"
      @flip-v="flipVertical"
    />

    <div
      class="viewer-stage"
      :class="{ dragging: isDragging, standee: productType === 'standee' }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <div class="viewer-plane" :style="planeStyle">
        <div class="viewer-badge" :class="productType">
          <img v-if="imageUrl" :src="imageUrl" alt="谷子平面预览" draggable="false" />
          <div v-else class="viewer-placeholder">暂无预览稿</div>
          <div class="viewer-shine" aria-hidden="true"></div>
        </div>
        <div v-if="productType === 'badge'" class="viewer-pin" aria-hidden="true"></div>
      </div>
      <div class="viewer-shadow" aria-hidden="true"></div>
    </div>

    <p class="canvas-caption">
      {{ productType === 'badge' ? '圆形吧唧' : '亚克力立牌' }} · {{ sizeMm }}mm · 拖拽旋转 · 按钮翻转
    </p>
  </div>
</template>

<style scoped>
.flat-viewer {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.viewer-stage {
  position: relative;
  width: min(100%, 420px);
  height: min(52vh, 400px);
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 900px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.viewer-stage.dragging {
  cursor: grabbing;
}

.viewer-plane {
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.05s linear;
}

.viewer-stage.dragging .viewer-plane {
  transition: none;
}

.viewer-badge {
  position: relative;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
  border: 3px solid rgba(167, 139, 250, 0.35);
  background: var(--surface-2);
}

.viewer-badge.standee {
  width: 210px;
  height: 280px;
  border-radius: 16px;
}

.viewer-badge img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}

.viewer-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.viewer-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.25) 0%,
    transparent 40%,
    transparent 60%,
    rgba(255, 255, 255, 0.08) 100%
  );
  pointer-events: none;
}

.viewer-pin {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%) translateZ(12px);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(145deg, #e8e8f0, #b0b0c0);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}

.viewer-shadow {
  position: absolute;
  bottom: 12%;
  width: 180px;
  height: 24px;
  background: radial-gradient(ellipse, rgba(0, 0, 0, 0.35), transparent 70%);
  transform: rotateX(90deg) translateZ(-40px);
  pointer-events: none;
}

.viewer-stage.standee .viewer-shadow {
  width: 140px;
}

@media (max-width: 900px) {
  .viewer-stage {
    width: 100%;
    height: min(48vh, 360px);
  }

  .viewer-badge {
    width: min(72vw, 260px);
    height: min(72vw, 260px);
  }

  .viewer-badge.standee {
    width: min(52vw, 190px);
    height: min(68vw, 250px);
  }

  .viewer-shadow {
    width: 140px;
  }
}

@media (max-width: 480px) {
  .viewer-badge {
    width: min(78vw, 240px);
    height: min(78vw, 240px);
  }
}
</style>
