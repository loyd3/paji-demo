<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  DESIGN_TEMPLATES,
  FINISH_OPTIONS,
  FONT_OPTIONS,
  MASCOT_TIPS,
  PRODUCT_TYPES,
  SIZE_OPTIONS,
  TEXT_DEFAULTS,
} from '../config.js';
import { catalogApi, designApi, orderApi } from '../api/index.js';
import { useOrderPricing } from '../composables/useOrderPricing.js';
import { useBadgeDesigner } from '../composables/useBadgeDesigner.js';
import { useBreakpoint } from '../composables/useBreakpoint.js';
import MascotGuide from '../components/MascotGuide.vue';
import MobileTabBar from '../components/MobileTabBar.vue';
import MobileHeaderActions from '../components/MobileHeaderActions.vue';
import BadgeViewer2D from '../components/BadgeViewer2D.vue';
import ViewerControls from '../components/ViewerControls.vue';

const designer = useBadgeDesigner();
const { isMobile } = useBreakpoint();
const {
  canvasRef,
  sceneRef,
  badgeCanvas,
  productType,
  sizeId,
  bgColor,
  finishId,
  quantity,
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
  addText,
  toggleScene3dAutoRotate,
  resetScene3d,
  flipScene3dH,
  flipScene3dV,
} = designer;

const pricing = useOrderPricing(productType, sizeId, finishId, quantity);
const cartToast = ref('');
const serverTemplates = ref([]);
const loading = ref(false);

const tabs = [
  { id: 'design', label: '设计', icon: '🎨' },
  { id: 'flat', label: '平面', icon: '🔍' },
  { id: 'preview', label: '3D', icon: '✨' },
  { id: 'order', label: '下单', icon: '🛒' },
];

const isDesignTab = computed(() => activeTab.value === 'design');

function applyCanvasDisplaySize() {
  const map = { '32': 320, '58': 400, '75': 500 };
  let px = map[sizeId.value] ?? 400;
  if (isMobile.value) {
    px = Math.min(px, Math.floor(window.innerWidth * 0.88));
  }
  badgeCanvas.value?.setDisplaySize(px);
}

watch([isMobile, sizeId, activeTab], () => {
  if (activeTab.value === 'design') {
    requestAnimationFrame(applyCanvasDisplaySize);
  }
});

onMounted(async () => {
  window.addEventListener('resize', applyCanvasDisplaySize);
  try {
    const res = await catalogApi.getTemplates();
    serverTemplates.value = (res.data || []).map((t) => ({
      id: t.templateId,
      name: t.name,
      bg: t.bgColor,
      text: t.textColor,
      sample: t.sampleText,
    }));
  } catch {
    serverTemplates.value = [];
  }
  requestAnimationFrame(applyCanvasDisplaySize);
});

onUnmounted(() => {
  window.removeEventListener('resize', applyCanvasDisplaySize);
});

const displayTemplates = computed(() =>
  serverTemplates.value.length ? serverTemplates.value : DESIGN_TEMPLATES,
);

function onUpload(e) {
  const file = e.target.files?.[0];
  if (file) badgeCanvas.value?.addImageFromFile(file);
  e.target.value = '';
}

function applyTemplate(tpl) {
  badgeCanvas.value?.applyTemplate(tpl);
  bgColor.value = tpl.bg;
  textColor.value = tpl.text;
  textContent.value = tpl.sample;
  textSize.value = TEXT_DEFAULTS.fontSize;
  textFont.value = TEXT_DEFAULTS.fontFamily;
}

async function saveDesign() {
  syncPreview();
  loading.value = true;
  try {
    await designApi.save({
      title: '我的谷圈设计',
      productType: productType.value,
      previewImage: previewUrl.value,
      designJson: JSON.stringify({ bgColor: bgColor.value, productType: productType.value }),
    });
    cartToast.value = '设计稿已保存到云端 ♡';
  } catch (e) {
    cartToast.value = e.message?.includes('401') ? '请先登录后再保存（admin/otaku 123456）' : '保存失败，请确认后端已启动';
  } finally {
    loading.value = false;
    setTimeout(() => { cartToast.value = ''; }, 2500);
  }
}

async function submitOrder() {
  syncPreview();
  loading.value = true;
  try {
    const res = await orderApi.create({
      productType: productType.value,
      sizeId: sizeId.value,
      finishId: finishId.value,
      quantity: quantity.value,
      previewImage: previewUrl.value,
    });
    cartToast.value = `下单成功！订单号 ${res.data.orderNo}`;
  } catch (e) {
    cartToast.value = e.message?.includes('401') ? '请先登录后下单（otaku / 123456）' : (e.message || '下单失败');
  } finally {
    loading.value = false;
    setTimeout(() => { cartToast.value = ''; }, 3000);
  }
}

function downloadPng() {
  syncPreview();
  const link = document.createElement('a');
  link.href = previewUrl.value;
  link.download = `paji-${productType.value}-${sizeId.value}mm.png`;
  link.click();
}
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="header-brand">
        <span class="logo">PAJI</span>
        <div>
          <h1>谷圈定制工坊</h1>
          <p>Vue3 · Fabric · Three.js · Spring Cloud 微服务</p>
        </div>
      </div>
      <div class="header-actions header-actions--desktop">
        <router-link :to="{ name: 'live2d-studio' }" class="btn btn-ghost">Live2D 工坊</router-link>
        <button type="button" class="btn btn-ghost" @click="saveDesign" :disabled="loading">保存稿</button>
        <button type="button" class="btn btn-ghost" @click="downloadPng">下载</button>
        <button type="button" class="btn btn-primary" @click="submitOrder" :disabled="loading">
          提交订单 ¥{{ pricing.total }}
        </button>
      </div>
      <MobileHeaderActions class="header-actions--mobile">
        <button type="button" class="btn btn-primary btn-compact" :disabled="loading" @click="submitOrder">
          下单 ¥{{ pricing.total }}
        </button>
        <template #menu="{ close }">
          <router-link :to="{ name: 'live2d-studio' }" class="mobile-menu-item" @click="close">Live2D 工坊</router-link>
          <button type="button" class="mobile-menu-item" :disabled="loading" @click="saveDesign(); close()">保存设计稿</button>
          <button type="button" class="mobile-menu-item" @click="downloadPng(); close()">下载 PNG</button>
        </template>
      </MobileHeaderActions>
    </header>

    <MascotGuide :tip="MASCOT_TIPS[tipIndex]" :compact="isMobile" />

    <main class="workspace" :class="`tab-${activeTab}`">
      <aside v-show="isDesignTab" class="panel panel-tools">
        <section class="tool-section">
          <h2>商品类型</h2>
          <div class="chip-group">
            <button
              v-for="p in PRODUCT_TYPES"
              :key="p.id"
              type="button"
              class="chip"
              :class="{ active: productType === p.id }"
              @click="productType = p.id"
            >
              <span>{{ p.emoji }}</span> {{ p.name }}
            </button>
          </div>
        </section>

        <section class="tool-section">
          <h2>主题模板 <small v-if="serverTemplates.length">· API</small></h2>
          <div class="template-grid">
            <button
              v-for="tpl in displayTemplates"
              :key="tpl.id"
              type="button"
              class="template-card"
              :style="{ background: tpl.bg, color: tpl.text }"
              @click="applyTemplate(tpl)"
            >
              {{ tpl.name }}
            </button>
          </div>
        </section>

        <section class="tool-section mobile-tools-hide-dup">
          <h2>素材</h2>
          <label class="btn btn-block btn-secondary file-label">
            <input type="file" accept="image/*" hidden @change="onUpload" />
            上传推し图
          </label>
          <button type="button" class="btn btn-block btn-secondary" @click="addText()">添加文字</button>
        </section>

        <section v-if="isTextSelected" class="tool-section">
          <h2>文字样式</h2>
          <label class="field">
            <span>内容</span>
            <input v-model="textContent" type="text" />
          </label>
          <label class="field">
            <span>字号 {{ textSize }}</span>
            <input v-model.number="textSize" type="range" min="12" max="120" />
          </label>
          <label class="field">
            <span>颜色</span>
            <input v-model="textColor" type="color" />
          </label>
          <label class="field">
            <span>字体</span>
            <select v-model="textFont">
              <option v-for="f in FONT_OPTIONS" :key="f.value" :value="f.value">{{ f.label }}</option>
            </select>
          </label>
        </section>

        <section class="tool-section">
          <h2>画布</h2>
          <label class="field">
            <span>背景色</span>
            <input v-model="bgColor" type="color" />
          </label>
          <label class="field">
            <span>规格</span>
            <select v-model="sizeId">
              <option v-for="s in SIZE_OPTIONS" :key="s.id" :value="s.id">{{ s.mm }}mm</option>
            </select>
          </label>
        </section>

        <section class="tool-section mobile-tools-hide-dup">
          <h2>图层</h2>
          <div class="layer-actions">
            <button type="button" class="btn btn-ghost" @click="badgeCanvas?.bringActiveToFront()">置顶</button>
            <button type="button" class="btn btn-ghost" @click="badgeCanvas?.sendActiveToBack()">置底</button>
            <button type="button" class="btn btn-ghost btn-danger" @click="badgeCanvas?.removeActiveObject()">删除</button>
          </div>
        </section>
      </aside>

      <div v-show="isDesignTab" class="canvas-area">
        <div v-if="isMobile" class="mobile-preview-strip">
          <div class="mobile-preview-thumb">
            <img v-if="previewUrl" :src="previewUrl" alt="实时稿" />
            <span v-else>稿</span>
          </div>
          <div class="mobile-preview-actions">
            <button type="button" class="btn btn-ghost btn-sm" @click="activeTab = 'flat'">平面查看</button>
            <button type="button" class="btn btn-ghost btn-sm" @click="activeTab = 'preview'">3D 查看</button>
          </div>
        </div>
        <div class="badge-frame edit-hover" :class="productType">
          <canvas ref="canvasRef"></canvas>
          <div class="badge-ring" aria-hidden="true"></div>
          <div v-if="productType === 'badge'" class="badge-pin" aria-hidden="true"></div>
        </div>
        <p class="canvas-caption">
          {{ productType === 'badge' ? '圆形吧唧' : '亚克力立牌' }} · {{ pricing.sizeOption.mm }}mm
        </p>

        <div v-if="isMobile" class="mobile-quick-tools">
          <div class="mobile-quick-row mobile-quick-row--upload">
            <label class="btn btn-secondary btn-sm file-label">
              <input type="file" accept="image/*" hidden @change="onUpload" />
              上传推し图
            </label>
          </div>
          <div class="mobile-quick-row mobile-quick-row--text">
            <button type="button" class="btn btn-secondary btn-sm" @click="addText()">添加文字</button>
            <button type="button" class="btn btn-ghost btn-sm" @click="badgeCanvas?.bringActiveToFront()">置顶</button>
            <button type="button" class="btn btn-ghost btn-sm" @click="badgeCanvas?.sendActiveToBack()">置底</button>
            <button type="button" class="btn btn-ghost btn-sm btn-danger" @click="badgeCanvas?.removeActiveObject()">删除</button>
          </div>
          <div v-if="isTextSelected" class="mobile-quick-row mobile-quick-row--text-style">
            <input v-model="textContent" class="mobile-text-input" type="text" placeholder="文字内容" />
            <input v-model="textColor" class="mobile-text-color" type="color" title="文字颜色" />
            <input v-model.number="textSize" class="mobile-text-size" type="range" min="12" max="120" :title="`字号 ${textSize}`" />
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'flat'" class="flat-view-area">
        <button type="button" class="btn btn-ghost back-btn mobile-only-hide" @click="activeTab = 'design'">← 返回设计</button>
        <BadgeViewer2D
          :image-url="previewUrl"
          :product-type="productType"
          :size-mm="pricing.sizeOption.mm"
        />
      </div>

      <div v-show="activeTab === 'preview'" class="preview-3d-area">
        <button type="button" class="btn btn-ghost back-btn mobile-only-hide" @click="activeTab = 'design'">← 返回设计</button>
        <ViewerControls
          mode="3d"
          :auto-rotate="scene3dAutoRotate"
          @reset="resetScene3d"
          @flip-h="flipScene3dH"
          @flip-v="flipScene3dV"
          @toggle-auto="toggleScene3dAutoRotate"
        />
        <div ref="sceneRef" class="scene-container"></div>
        <p class="canvas-caption">
          {{ isMobile ? '单指旋转 · 双指缩放 · 可暂停自动旋转' : 'Three.js 3D · 拖拽旋转缩放 · 可暂停自动旋转' }}
        </p>
      </div>

      <aside v-show="activeTab === 'order'" class="panel panel-order">
        <button type="button" class="btn btn-ghost back-btn mobile-only-hide" @click="activeTab = 'design'">← 返回设计</button>
        <section class="tool-section">
          <h2>订单明细</h2>
          <div class="order-card">
            <div class="order-preview">
              <img v-if="previewUrl" :src="previewUrl" alt="预览" />
            </div>
            <ul class="order-list">
              <li><span>商品</span><strong>{{ pricing.productLabel }}</strong></li>
              <li><span>规格</span><strong>{{ pricing.sizeOption.mm }}mm</strong></li>
              <li><span>工艺</span><strong>{{ pricing.finishOption.name }}</strong></li>
              <li><span>单价</span><strong>¥{{ pricing.unitPrice }}</strong></li>
            </ul>
          </div>
        </section>

        <section class="tool-section">
          <h2>工艺</h2>
          <div class="chip-group">
            <button
              v-for="f in FINISH_OPTIONS"
              :key="f.id"
              type="button"
              class="chip"
              :class="{ active: finishId === f.id }"
              @click="finishId = f.id"
            >
              {{ f.name }}<small v-if="f.extra">+¥{{ f.extra }}</small>
            </button>
          </div>
        </section>

        <section class="tool-section">
          <h2>数量</h2>
          <div class="qty-control">
            <button type="button" @click="quantity = Math.max(1, quantity - 1)">−</button>
            <span>{{ quantity }}</span>
            <button type="button" @click="quantity = Math.min(99, quantity + 1)">+</button>
          </div>
          <p v-if="pricing.discount < 1" class="discount-hint">
            团购 {{ Math.round((1 - pricing.discount) * 100) }}% OFF，已省 ¥{{ pricing.saved }}
          </p>
        </section>

        <div class="order-total">
          <span>合计</span>
          <strong>¥{{ pricing.total }}</strong>
        </div>
        <button type="button" class="btn btn-primary btn-block" :disabled="loading" @click="submitOrder">
          确认提交订单
        </button>
        <p class="order-note">C端账号 otaku / 123456 · 网关 http://localhost:8080</p>
      </aside>

      <aside v-show="activeTab === 'design'" class="panel panel-preview desktop-only">
        <h2>实时稿</h2>
        <div class="preview-box">
          <img v-if="previewUrl" :src="previewUrl" alt="预览" />
          <p v-else class="preview-placeholder">编辑中自动生成…</p>
        </div>
        <button type="button" class="btn btn-block btn-secondary" @click="activeTab = 'flat'">平面查看 →</button>
        <button type="button" class="btn btn-block btn-secondary" style="margin-top:0.4rem" @click="activeTab = 'preview'">3D 查看 →</button>
      </aside>
    </main>

    <MobileTabBar v-model="activeTab" :tabs="tabs" />

    <Transition name="toast">
      <div v-if="cartToast" class="cart-toast">{{ cartToast }}</div>
    </Transition>
  </div>
</template>

<style scoped>
small { opacity: 0.7; font-size: 0.7em; }
</style>
