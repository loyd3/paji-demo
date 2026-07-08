/** Live2D 预设形象（官方 Sample 模型，CDN 加载） */
export const LIVE2D_PRESETS = [
  {
    id: 'haru',
    name: 'Haru',
    desc: 'Cubism 4 官方示例 · 女',
    thumb: 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@0.4.0/test/assets/haru/haru_greeter_t03.2048/texture_00.png',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@0.4.0/test/assets/haru/haru_greeter_t03.model3.json',
    defaultMotion: 'Idle',
    tapMotion: 'TapBody',
  },
  {
    id: 'hiyori',
    name: 'Hiyori',
    desc: 'Cubism 4 官方示例 · 女',
    thumb: 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@0.4.0/test/assets/hiyori/hiyori_pro_t11.2048/texture_00.png',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@0.4.0/test/assets/hiyori/hiyori_pro_t11.model3.json',
    defaultMotion: 'Idle',
    tapMotion: 'TapBody',
  },
];

/** 可手动调节的基础参数（不同模型 ID 可能略有差异） */
export const LIVE2D_PARAM_DEFS = [
  { id: 'ParamAngleX', label: '头部左右', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamAngleY', label: '头部上下', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamAngleZ', label: '头部倾斜', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamBodyAngleX', label: '身体左右', min: -10, max: 10, step: 1, default: 0 },
  { id: 'ParamEyeLOpen', label: '左眼开度', min: 0, max: 1, step: 0.05, default: 1 },
  { id: 'ParamEyeROpen', label: '右眼开度', min: 0, max: 1, step: 0.05, default: 1 },
  { id: 'ParamMouthOpenY', label: '嘴巴张开', min: 0, max: 1, step: 0.05, default: 0 },
];

export const LIVE2D_TIPS = [
  '拖拽画布区域，角色会跟随视线转头～',
  '点击身体可触发 Tap 动作，左侧可切换动作与表情',
  '右侧滑块可微调参数，导出 JSON 可给详情页/客服预览',
  '完整建模请在 Live2D Cubism Editor 完成，这里做形象装配',
];
