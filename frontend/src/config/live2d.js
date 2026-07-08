/** Live2D 预设形象（CDN 官方 Sample） */
const GUANSSS =
  'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@0.4.0/test/assets';
const CUBISM =
  'https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@5-r.4/Samples/Resources';

export const LIVE2D_PRESETS = [
  {
    id: 'haru',
    name: 'Haru',
    desc: 'Cubism 4 · 问候女仆',
    thumb: `${GUANSSS}/haru/haru_greeter_t03.2048/texture_00.png`,
    modelUrl: `${GUANSSS}/haru/haru_greeter_t03.model3.json`,
    defaultMotion: 'Idle',
    tapMotion: 'TapBody',
    bg: '#1a1430',
  },
  {
    id: 'hiyori',
    name: 'Hiyori',
    desc: 'Cubism 4 · 活力少女',
    thumb: `${GUANSSS}/hiyori/hiyori_pro_t11.2048/texture_00.png`,
    modelUrl: `${GUANSSS}/hiyori/hiyori_pro_t11.model3.json`,
    defaultMotion: 'Idle',
    tapMotion: 'TapBody',
    bg: '#12223a',
  },
];

/** 额外可选模型（移动端网络较弱时可后加载） */
export const LIVE2D_EXTRA_PRESETS = [
  {
    id: 'mao',
    name: 'Mao',
    desc: 'Cubism 5 Sample · 猫耳风',
    thumb: `${CUBISM}/Mao/Mao.2048/texture_00.png`,
    modelUrl: `${CUBISM}/Mao/Mao.model3.json`,
    defaultMotion: 'Idle',
    tapMotion: 'TapBody',
    bg: '#241820',
  },
  {
    id: 'natori',
    name: 'Natori',
    desc: 'Cubism 5 Sample · 主播风',
    thumb: `${CUBISM}/Natori/Natori.2048/texture_00.png`,
    modelUrl: `${CUBISM}/Natori/Natori.model3.json`,
    defaultMotion: 'Idle',
    tapMotion: 'Tap',
    bg: '#201830',
  },
];

export const LIVE2D_ALL_PRESETS = [...LIVE2D_PRESETS, ...LIVE2D_EXTRA_PRESETS];

/** 可手动调节的基础参数 */
export const LIVE2D_PARAM_DEFS = [
  { id: 'ParamAngleX', label: '头部左右', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamAngleY', label: '头部上下', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamAngleZ', label: '头部倾斜', min: -30, max: 30, step: 1, default: 0 },
  { id: 'ParamBodyAngleX', label: '身体左右', min: -10, max: 10, step: 1, default: 0 },
  { id: 'ParamEyeLOpen', label: '左眼开度', min: 0, max: 1, step: 0.05, default: 1 },
  { id: 'ParamEyeROpen', label: '右眼开度', min: 0, max: 1, step: 0.05, default: 1 },
  { id: 'ParamMouthOpenY', label: '嘴巴张开', min: 0, max: 1, step: 0.05, default: 0 },
  { id: 'ParamBreath', label: '呼吸', min: 0, max: 1, step: 0.05, default: 0.5 },
];

export const LIVE2D_STAGE_BGS = [
  { id: 'night', label: '夜色', value: '#14101f' },
  { id: 'sakura', label: '花粉', value: '#2a1830' },
  { id: 'ocean', label: '晴空', value: '#10243a' },
  { id: 'mint', label: '薄荷', value: '#142820' },
  { id: 'clear', label: '透明', value: 'transparent' },
];

export const LIVE2D_TIPS = [
  '顶部「← 谷子设计」可随时返回定制首页',
  '拖拽/滑动舞台，角色会跟随视线转头～',
  '点击身体触发 Tap；点头可切换随机表情',
  '支持缩放、换背景、截图 PNG、导入导出 JSON',
  '也可粘贴网络上的 .model3.json 地址做自定义加载',
];
