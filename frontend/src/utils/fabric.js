const TEXT_TYPES = new Set(['textbox', 'i-text', 'text']);

export function isTextObject(obj) {
  return Boolean(obj && TEXT_TYPES.has(obj.type));
}

/** cover 模式：图片铺满圆形画布 */
export function fitImageToCanvas(img, canvasSize) {
  const scale = Math.max(canvasSize / img.width, canvasSize / img.height);
  img.set({
    scaleX: scale,
    scaleY: scale,
    originX: 'center',
    originY: 'center',
    left: canvasSize / 2,
    top: canvasSize / 2,
  });
}
