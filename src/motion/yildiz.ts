// Avrupa bayrağındaki beş köşeli yıldız: iç köşe yarıçapı, dış yarıçapın 0,382 katı.
const IC = 0.381966;

export function koseler(cx: number, cy: number, r: number, aci = 0): [number, number][] {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + aci, k = i % 2 ? r * IC : r;
    return [cx + k * Math.cos(a), cy + k * Math.sin(a)];
  });
}
/** Bir dikdörtgeni t (0-1) kadar açan yıldız; t=1 tamamını örter. */
export const yildiz = (w: number, h: number, t: number, aci = 0) =>
  `polygon(${koseler(w / 2, h / 2, (Math.hypot(w, h) / 2 / IC) * t, aci).map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
/** Tersi: dikdörtgenin ortasında büyüyen yıldız biçimli delik. */
export function delik(w: number, h: number, t: number, aci = 0) {
  const p = koseler(w / 2, h / 2, (Math.hypot(w, h) / 2 / IC) * t, aci);
  return `polygon(evenodd,0 0,${w}px 0,${w}px ${h}px,0 ${h}px,0 0,${[...p, p[0]].map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')},0 0)`;
}
export const YILDIZ_YOL = 'M' + koseler(50, 50, 50).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z';
