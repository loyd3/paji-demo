const CUBISM_CORE_SRC = '/lib/live2dcubismcore.min.js';

let loadPromise = null;

/**
 * 加载 Live2D Cubism 4 Core（window.Live2DCubismCore）
 * 必须在 import('pixi-live2d-display/cubism4') 之前完成
 */
export function loadCubismCore() {
  if (typeof window !== 'undefined' && window.Live2DCubismCore) {
    return Promise.resolve(window.Live2DCubismCore);
  }

  if (!loadPromise) {
    loadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${CUBISM_CORE_SRC}"]`);
      if (existing) {
        existing.addEventListener('load', () => {
          if (window.Live2DCubismCore) resolve(window.Live2DCubismCore);
          else reject(new Error('Cubism Core 脚本已加载，但未找到 Live2DCubismCore'));
        });
        existing.addEventListener('error', () => reject(new Error('Cubism Core 加载失败')));
        return;
      }

      const script = document.createElement('script');
      script.src = CUBISM_CORE_SRC;
      script.async = true;
      script.onload = () => {
        if (window.Live2DCubismCore) resolve(window.Live2DCubismCore);
        else reject(new Error('Cubism Core 脚本已加载，但未找到 Live2DCubismCore'));
      };
      script.onerror = () => reject(new Error('Cubism Core 加载失败，请检查 /lib/live2dcubismcore.min.js'));
      document.head.appendChild(script);
    });
  }

  return loadPromise;
}
