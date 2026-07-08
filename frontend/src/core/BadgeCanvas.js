import { Canvas, Circle, FabricImage, Rect, Textbox } from 'fabric';
import { BADGE_CONFIG, TEXT_DEFAULTS } from '../config.js';
import { fitImageToCanvas, isTextObject } from '../utils/fabric.js';

/**
 * Fabric 画布核心：裁切、图层、导出、设计变更通知
 */
export class BadgeCanvas {
  #selectionListeners = new Set();
  #designListeners = new Set();
  #productType = 'badge';

  constructor(canvasEl, { logicalSize = BADGE_CONFIG.logicalSize, backgroundColor } = {}) {
    this.canvasEl = canvasEl;
    this.logicalSize = logicalSize;

    this.canvas = new Canvas(canvasEl, {
      width: logicalSize,
      height: logicalSize,
      backgroundColor: backgroundColor ?? BADGE_CONFIG.defaultBackground,
      selection: true,
      preserveObjectStacking: true,
    });

    this.#applyClipPath(this.#productType);
    this.#bindCanvasEvents();
  }

  get productType() {
    return this.#productType;
  }

  onSelectionChange(listener) {
    this.#selectionListeners.add(listener);
    return () => this.#selectionListeners.delete(listener);
  }

  onDesignChange(listener) {
    this.#designListeners.add(listener);
    return () => this.#designListeners.delete(listener);
  }

  getActiveObject() {
    return this.canvas.getActiveObject();
  }

  render() {
    this.canvas.requestRenderAll();
  }

  async addImageFromFile(file) {
    if (!file?.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    try {
      await this.addImageFromUrl(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async addImageFromUrl(url, { cover = true, scale = 0.35 } = {}) {
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });

    if (cover) {
      fitImageToCanvas(img, this.logicalSize);
    } else {
      const s = (this.logicalSize * scale) / Math.max(img.width, img.height);
      img.set({
        scaleX: s,
        scaleY: s,
        originX: 'center',
        originY: 'center',
        left: this.logicalSize / 2,
        top: this.logicalSize / 2,
      });
    }

    this.canvas.add(img);
    this.canvas.setActiveObject(img);
    this.render();
    this.#emitDesignChange();
  }

  addText(styles = {}) {
    const { logicalSize } = this;
    const text = new Textbox(styles.content ?? TEXT_DEFAULTS.content, {
      left: logicalSize / 2,
      top: logicalSize / 2,
      originX: 'center',
      originY: 'center',
      width: TEXT_DEFAULTS.width,
      fontSize: styles.fontSize ?? TEXT_DEFAULTS.fontSize,
      fill: styles.fill ?? TEXT_DEFAULTS.fill,
      fontFamily: styles.fontFamily ?? TEXT_DEFAULTS.fontFamily,
      textAlign: 'center',
      fontWeight: TEXT_DEFAULTS.fontWeight,
      shadow: TEXT_DEFAULTS.shadow,
    });

    this.canvas.add(text);
    this.canvas.setActiveObject(text);
    this.render();
    this.#emitDesignChange();
    text.enterEditing();
    text.selectAll();
    return text;
  }

  clearTextObjects() {
    const toRemove = this.canvas.getObjects().filter(isTextObject);
    for (const obj of toRemove) {
      this.canvas.remove(obj);
    }
    this.canvas.discardActiveObject();
    this.#emitSelection(null);
    this.render();
    this.#emitDesignChange();
  }

  applyTemplate(template) {
    this.clearTextObjects();
    this.setBackgroundColor(template.bg);
    const text = this.addText({
      content: template.sample,
      fill: template.text,
      fontFamily: TEXT_DEFAULTS.fontFamily,
      fontSize: TEXT_DEFAULTS.fontSize,
    });
    return text;
  }

  setProductType(type) {
    if (this.#productType === type) return;
    this.#productType = type;
    this.#applyClipPath(type);
    this.render();
    this.#emitDesignChange();
  }

  removeActiveObject() {
    const obj = this.getActiveObject();
    if (!obj) return false;

    this.canvas.remove(obj);
    this.canvas.discardActiveObject();
    this.render();
    this.#emitSelection(null);
    this.#emitDesignChange();
    return true;
  }

  bringActiveToFront() {
    const obj = this.getActiveObject();
    if (!obj) return;
    this.canvas.bringObjectToFront(obj);
    this.render();
    this.#emitDesignChange();
  }

  sendActiveToBack() {
    const obj = this.getActiveObject();
    if (!obj) return;
    this.canvas.sendObjectToBack(obj);
    this.render();
    this.#emitDesignChange();
  }

  setBackgroundColor(color) {
    this.canvas.backgroundColor = color;
    this.render();
    this.#emitDesignChange();
  }

  setDisplaySize(displayPx) {
    const scale = displayPx / this.logicalSize;
    this.canvasEl.width = displayPx;
    this.canvasEl.height = displayPx;
    this.canvas.setDimensions({ width: displayPx, height: displayPx });
    this.canvas.setZoom(scale);
    this.render();
  }

  exportPng() {
    return this.canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: BADGE_CONFIG.exportMultiplier,
    });
  }

  bindDeleteKey() {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const obj = this.getActiveObject();
      if (!obj || (isTextObject(obj) && obj.isEditing)) return;
      this.removeActiveObject();
    });
  }

  dispose() {
    this.canvas.dispose();
  }

  #applyClipPath(type) {
    const { logicalSize } = this;
    const center = logicalSize / 2;

    if (type === 'standee') {
      this.canvas.clipPath = new Rect({
        width: logicalSize * 0.72,
        height: logicalSize * 0.92,
        rx: 16,
        ry: 16,
        originX: 'center',
        originY: 'center',
        left: center,
        top: center,
        absolutePositioned: false,
      });
    } else {
      this.canvas.clipPath = new Circle({
        radius: logicalSize / 2,
        originX: 'center',
        originY: 'center',
        left: center,
        top: center,
        absolutePositioned: false,
      });
    }
  }

  #bindCanvasEvents() {
    const onSelect = (e) => this.#emitSelection(e.selected?.[0] ?? null);

    this.canvas.on('selection:created', onSelect);
    this.canvas.on('selection:updated', onSelect);
    this.canvas.on('selection:cleared', () => this.#emitSelection(null));
    this.canvas.on('object:modified', () => {
      this.#emitSelection(this.getActiveObject());
      this.#emitDesignChange();
    });

    for (const event of ['object:added', 'object:removed', 'text:changed']) {
      this.canvas.on(event, () => this.#emitDesignChange());
    }
  }

  #emitSelection(obj) {
    for (const listener of this.#selectionListeners) listener(obj);
  }

  #emitDesignChange() {
    for (const listener of this.#designListeners) listener();
  }
}
