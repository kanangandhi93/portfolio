/** Small helpers shared by the scroll-driven sections. */
export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const span = (v: number, from: number, to: number): number => clamp01((v - from) / (to - from));
export const smooth = (t: number): number => t * t * (3 - 2 * t);
/** Share of the remaining gap to close this frame. Never overshoots, however slow the frame was. */
export const follow = (rate: number, frames: number): number => 1 - Math.pow(1 - rate, frames);
export const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Rgb = [number, number, number];
const toRgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Reads a colour at position `t` along a list of stops (0 = first, 1 = second, ...). */
export function colourAt(stops: readonly string[], t: number): string {
  const i = Math.min(stops.length - 2, Math.max(0, Math.floor(t)));
  const f = clamp01(t - i);
  const a = toRgb(stops[i]);
  const b = toRgb(stops[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(' ')})`;
}
