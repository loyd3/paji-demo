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
  }

  async init() {
    await ensureLive2D();

    const canvas = document.createElement('canvas');
    canvas.className = 'live2d-canvas';
    this.container.innerHTML = '';
    this.container.appendChild(canvas);

    this.app = new PIXI.Application({
      view: canvas,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    this._resize();
    this._resizeObserver = new ResizeObserver(() => this._resize());
    this._resizeObserver.observe(this.container);
  }

  _resize() {
    if (!this.app || !this.container) return;
    const { clientWidth, clientHeight } = this.container;
    this.app.renderer.resize(Math.max(clientWidth, 1), Math.max(clientHeight, 1));
    this._centerModel();
  }

  _centerModel() {
    if (!this.model || !this.app) return;
    const { width, height } = this.app.renderer;
    const bounds = this.model.getBounds();
    const scale = Math.min(width / (bounds.width || 1), height / (bounds.height || 1)) * 0.85;
    this.model.scale.set(scale);
    this.model.x = width / 2;
    this.model.y = height * 0.92;
    this.model.anchor.set(0.5, 1);
  }

  async loadModel(url, { autoInteract = false } = {}) {
    const Live2DModel = await ensureLive2D();

    if (this.model) {
      if (this._onHit) this.model.off('hit', this._onHit);
      this.app.stage.removeChild(this.model);
      this.model.destroy();
      this.model = null;
    }

    this.model = await Live2DModel.from(url, { autoInteract });
    this.app.stage.addChild(this.model);
    this._centerModel();

    this._onHit = (hitAreas) => {
      this.model?.emit('live2d:hit', hitAreas);
    };
    this.model.on('hit', this._onHit);

    return this.model;
  }

  getManifest() {
    if (!this.model?.internalModel) {
      return { motions: [], expressions: [], params: [] };
    }

    const settings = this.model.internalModel.settings;
    const motions = (settings?.motions ?? []).map((m) => ({
      group: m.name,
      count: m.files?.length ?? 0,
    }));
    const expressions = (settings?.expressions ?? []).map((e) => e.name);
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
    return this.model?.expression(name);
  }

  /** 鼠标位置 → 视线跟随 */
  followPointer(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;
    this.setParam('ParamAngleX', nx * 30);
    this.setParam('ParamAngleY', -ny * 30);
    this.setParam('ParamBodyAngleX', nx * 10);
  }

  on(event, handler) {
    this.model?.on(event, handler);
  }

  off(event, handler) {
    this.model?.off(event, handler);
  }

  destroy() {
    this._resizeObserver?.disconnect();
    if (this.model && this._onHit) this.model.off('hit', this._onHit);
    this.model?.destroy();
    this.app?.destroy(true, { children: true, texture: true, baseTexture: true });
    this.model = null;
    this.app = null;
    if (this.container) this.container.innerHTML = '';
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
];
