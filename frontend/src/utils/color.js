/** 将 Fabric 填充色（hex 或 rgb）统一为 #rrggbb */
export function rgbToHex(color) {
  if (!color || typeof color !== 'string') return '#ffffff';
  if (color.startsWith('#')) return color;

  const match = color.match(/\d+/g);
  if (!match || match.length < 3) return '#ffffff';

  return (
    '#' +
    match
      .slice(0, 3)
      .map((n) => Number(n).toString(16).padStart(2, '0'))
      .join('')
  );
}
