/** 画布与导出 */
export const BADGE_CONFIG = {
  logicalSize: 400,
  exportMultiplier: 2,
  defaultBackground: '#ff6b9d',
  defaultDisplaySize: 400,
};

export const TEXT_DEFAULTS = {
  content: '推ししか勝たん',
  fontSize: 36,
  fontFamily: 'ZCOOL KuaiLe',
  fill: '#ffffff',
  width: 220,
  fontWeight: '600',
  shadow: {
    color: 'rgba(0,0,0,0.35)',
    blur: 4,
    offsetX: 1,
    offsetY: 2,
  },
};

export const FONT_OPTIONS = [
  { value: 'ZCOOL KuaiLe', label: '快乐体' },
  { value: 'Noto Sans SC', label: '思源黑体' },
  { value: 'Impact, sans-serif', label: 'Impact' },
  { value: 'Georgia, serif', label: 'Georgia' },
];

/** 商品类型 */
export const PRODUCT_TYPES = [
  { id: 'badge', name: '吧唧', emoji: '⚪', desc: '圆形马口铁徽章' },
  { id: 'standee', name: '立牌', emoji: '🪧', desc: '亚克力桌面立牌' },
];

/** 规格与基础价（元） */
export const SIZE_OPTIONS = [
  { id: '32', mm: 32, displayPx: 320, badgePrice: 6, standeePrice: 12 },
  { id: '58', mm: 58, displayPx: 400, badgePrice: 8, standeePrice: 18 },
  { id: '75', mm: 75, displayPx: 500, badgePrice: 12, standeePrice: 25 },
];

/** 工艺加价 */
export const FINISH_OPTIONS = [
  { id: 'matte', name: '哑光', extra: 0 },
  { id: 'glitter', name: '闪粉', extra: 2 },
  { id: 'holographic', name: '镭射', extra: 3 },
];

/** 二次元主题模板 */
export const DESIGN_TEMPLATES = [
  { id: 'sakura', name: '樱花粉', bg: '#ffb7d5', text: '#ffffff', sample: '推し活中♡' },
  { id: 'neon', name: '赛博紫', bg: '#7c3aed', text: '#e9d5ff', sample: 'OTAKU MODE' },
  { id: 'ocean', name: '清透蓝', bg: '#38bdf8', text: '#ffffff', sample: '本命最高！' },
  { id: 'midnight', name: '午夜黑', bg: '#1e1b4b', text: '#fbbf24', sample: 'ONLY ONE' },
];

/** ACGN 贴纸（内联 SVG） */
export const STICKERS = [
  {
    id: 'star',
    name: '星星',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="50,5 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38" fill="#fde047" stroke="#f59e0b" stroke-width="3"/></svg>')}`,
  },
  {
    id: 'heart',
    name: '爱心',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 88 C20 60 5 45 5 28 C5 12 18 5 30 5 C40 5 47 12 50 18 C53 12 60 5 70 5 C82 5 95 12 95 28 C95 45 80 60 50 88Z" fill="#fb7185" stroke="#e11d48" stroke-width="2"/></svg>')}`,
  },
  {
    id: 'sparkle',
    name: '闪粉',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="62" text-anchor="middle" font-size="48">✨</text></svg>')}`,
  },
  {
    id: 'cat',
    name: '猫耳',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="62" text-anchor="middle" font-size="48">🐱</text></svg>')}`,
  },
  {
    id: 'fire',
    name: '热呼',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="62" text-anchor="middle" font-size="44">🔥</text></svg>')}`,
  },
  {
    id: 'crown',
    name: '王冠',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="62" text-anchor="middle" font-size="44">👑</text></svg>')}`,
  },
];

export const MASCOT_TIPS = [
  '上传推し美图，开始你的谷圈定制之旅～',
  '试试右侧贴纸，谷味瞬间拉满！',
  '切换立牌模式，看看 3D 亚克力效果',
  '满意了就加入购物车，支持同人创作者♡',
];
