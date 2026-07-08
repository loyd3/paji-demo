import * as PIXI from 'pixi.js';
import { loadCubismCore } from '../utils/loadCubismCore.js';

let Live2DModelClass = null;
let live2dReady = null;

async function ensureLive2D() {
  if (Live2DModelClass) return Live2DModelClass;

  if (!live2dReady) {
    live2dReady = (async () => {
      await loadCubismCore();
      if (typeof window !== 'undefined') {
        window.PIXI = PIXI;
      }
      const mod = await import('pixi-live2d-display/cubism4');
      Live2DModelClass = mod.Live2DModel;
      return Live2DModelClass;
    })();
  }

  return live2dReady;
}

/**
 * Live2D 预览播放器：封装 Pixi 舞台、模型加载、参数与动作控制
 */
export class Live2dPlayer {
  constructor(container) {
    this.container = container;
    this.app = null;
    this.model = null;
    this._resizeObserver = null;
    this._onHit = null;
    this._hitHandlers = new Set();
    this._zoom = 1;
    this._offsetX = 0;
    this._offsetY = 0;
    this._bgColor = 0x14101f;
  }

  async init() {
    await ensureLive2D();

    // 只接管专用 canvas host，不要清空整个 Vue 容器（否则会拆掉 overlay）
    let host = this.container.querySelector('.live2d-canvas-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'live2d-canvas-host';
      this.container.prepend(host);
    }
    host.innerHTML = '';

    const canvas = document.createElement('canvas');
    canvas.className = 'live2d-canvas';
    host.appendChild(canvas);
    this.host = host;

    this.app = new PIXI.Application({
      view: canvas,
      backgroundAlpha: 1,
      backgroundColor: this._bgColor,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      powerPreference: 'high-performance',
    });

    this._resize();
    this._resizeObserver = new ResizeObserver(() => this._resize());
    this._resizeObserver.observe(this.container);
  }

  setBackground(color) {
    if (!this.app) return;
    if (!color || color === 'transparent') {
      this.app.renderer.backgroundAlpha = 0;
      this.container.style.background = 'transparent';
      return;
    }
    this._bgColor = Number(String(color).replace('#', '0x'));
    this.app.renderer.backgroundAlpha = 1;
    this.app.renderer.backgroundColor = this._bgColor;
    this.container.style.background = color;
  }

  setZoom(zoom) {
    this._zoom = Math.min(2.4, Math.max(0.45, Number(zoom) || 1));
    this._centerModel();
  }

  nudge(dx = 0, dy = 0) {
    this._offsetX += dx;
    this._offsetY += dy;
    this._centerModel();
  }

  resetTransform() {
    this._zoom = 1;
    this._offsetX = 0;
    this._offsetY = 0;
    this._centerModel();
  }

  _resize() {
    if (!this.app || !this.container) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(Math.floor(rect.width || this.container.clientWidth || 0), 1);
    const h = Math.max(Math.floor(rect.height || this.container.clientHeight || 0), 1);
    if (w < 2 || h < 2) return;
    this.app.renderer.resize(w, h);
    if (this.app.view) {
      this.app.view.style.width = '100%';
      this.app.view.style.height = '100%';
      this.app.view.style.touchAction = 'none';
      this.app.view.style.display = 'block';
    }
    this._centerModel();
  }

  resize() {
    this._resize();
  }

  _centerModel() {
    if (!this.model || !this.app) return;
    const { width, height } = this.app.renderer;
    const bounds = this.model.getLocalBounds?.() ?? this.model.getBounds();
    const bw = Math.max(bounds.width || 1, 1);
    const bh = Math.max(bounds.height || 1, 1);
    const scale = Math.min(width / bw, height / bh) * 0.88 * this._zoom;
    this.model.scale.set(scale);
    this.model.anchor?.set?.(0.5, 1);
    this.model.x = width / 2 + this._offsetX;
    this.model.y = height * 0.94 + this._offsetY;
  }

  async loadModel(url, { autoInteract = false } = {}) {
    const Live2DModel = await ensureLive2D();

    if (this.model) {
      if (this._onHit) this.model.off('hit', this._onHit);
      this.app.stage.removeChild(this.model);
      this.model.destroy();
      this.model = null;
    }

    this.resetTransform();
    this.model = await Live2DModel.from(url, { autoInteract });
    this.app.stage.addChild(this.model);
    this._centerModel();

    this._onHit = (hitAreas) => {
      for (const handler of this._hitHandlers) handler(hitAreas);
    };
    this.model.on('hit', this._onHit);

    return this.model;
  }

  getManifest() {
    if (!this.model?.internalModel) {
      return { motions: [], expressions: [], params: [] };
    }

    const settings = this.model.internalModel.settings;
    const motionDefs = settings?.motions;
    let motions = [];

    if (Array.isArray(motionDefs)) {
      motions = motionDefs.map((m) => ({
        group: m.GroupName || m.name || m.Name || 'Idle',
        count: m.Motions?.length || m.files?.length || 1,
      }));
    } else if (motionDefs && typeof motionDefs === 'object') {
      motions = Object.entries(motionDefs).map(([group, files]) => ({
        group,
        count: Array.isArray(files) ? files.length : 1,
      }));
    }

    // motion manager fallback
    if (!motions.length) {
      const groups = this.model.internalModel.motionManager?.definitions
        ? Object.keys(this.model.internalModel.motionManager.definitions)
        : [];
      motions = groups.map((group) => ({
        group,
        count: this.model.internalModel.motionManager.definitions[group]?.length || 1,
      }));
    }

    const exprDefs = settings?.expressions;
    let expressions = [];
    if (Array.isArray(exprDefs)) {
      expressions = exprDefs
        .map((e) => e.Name || e.name)
        .filter(Boolean);
    } else if (exprDefs && typeof exprDefs === 'object') {
      expressions = Object.keys(exprDefs);
    }

    const params = LIVE2D_PARAM_IDS.filter((id) => this.hasParam(id));
    return { motions, expressions, params };
  }

  hasParam(id) {
    try {
      return this.model?.internalModel?.coreModel?.getParameterIndex(id) >= 0;
    } catch {
      return false;
    }
  }

  getParam(id) {
    try {
      return this.model?.internalModel?.coreModel?.getParameterValueById(id) ?? 0;
    } catch {
      return 0;
    }
  }

  setParam(id, value) {
    try {
      this.model?.internalModel?.coreModel?.setParameterValueById(id, value);
    } catch {
      /* 部分模型无此参数 */
    }
  }

  playMotion(group, index = 0, priority = 2) {
    return this.model?.motion(group, index, priority);
  }

  setExpression(name) {
    if (!name) return this.model?.expression();
    return this.model?.expression(name);
  }

  /** 鼠标位置 → 视线跟随 */
  followPointer(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    this.setParam('ParamAngleX', nx * 30);
    this.setParam('ParamAngleY', -ny * 30);
    this.setParam('ParamBodyAngleX', nx * 10);
  }

  capturePng() {
    if (!this.app) return '';
    this.app.renderer.render(this.app.stage);
    return this.app.view.toDataURL('image/png');
  }

  on(event, handler) {
    if (event === 'live2d:hit') {
      this._hitHandlers.add(handler);
      return;
    }
    this.model?.on(event, handler);
  }

  off(event, handler) {
    if (event === 'live2d:hit') {
      this._hitHandlers.delete(handler);
      return;
    }
    this.model?.off(event, handler);
  }

  destroy() {
    this._resizeObserver?.disconnect();
    if (this.model && this._onHit) this.model.off('hit', this._onHit);
    this._hitHandlers.clear();
    this.model?.destroy();
    this.app?.destroy(true, { children: true, texture: true, baseTexture: true });
    this.model = null;
    this.app = null;
    if (this.host) this.host.innerHTML = '';
  }
}

const LIVE2D_PARAM_IDS = [
  'ParamAngleX',
  'ParamAngleY',
  'ParamAngleZ',
  'ParamBodyAngleX',
  'ParamEyeLOpen',
  'ParamEyeROpen',
  'ParamMouthOpenY',
  'ParamBreath',
];
