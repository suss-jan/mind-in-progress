/** Small, pure calculations. Native scroll provides all timing; no wheel interception. */
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const blend = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
export function sceneFrame(scroll, top, height, viewport, reduced = false, final = false) {
  const local = scroll - top;
  const range = Math.max(1, height - viewport);
  const progress = clamp(local / range);
  const entrance = ease(0, .76, 1 - (top - scroll) / viewport);
  const departure = final ? 1 : 1 - ease(.73, 1, progress);
  const opacity = local > range && !final ? 0 : entrance * departure;
  return { progress, opacity: reduced ? (local > -viewport && local < height ? 1 : 0) : opacity, scale: reduced ? 1 : 1.045 - entrance * .045 - (1 - departure) * .09, y: reduced ? 0 : (1 - entrance) * 28 - (1 - departure) * 14 };
}
export function qubit(theta) {
  const radians = theta * Math.PI / 180;
  const p0 = Math.cos(radians / 2) ** 2;
  return { x: 170 + 121 * Math.sin(radians) * .77, y: 170 - 121 * Math.cos(radians), p0, p1: 1 - p0 };
}
