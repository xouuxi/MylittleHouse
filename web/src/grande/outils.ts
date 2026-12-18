export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const entre = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
export const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Point = [number, number];

/** Prépare un canvas à la taille de son affichage et à la couleur du texte du moment. */
export function toile(cv: HTMLCanvasElement) {
  const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1;
  if (cv.width !== Math.round(r.width * k)) { cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); }
  const x = cv.getContext("2d")!;
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height);
  const encre = getComputedStyle(document.documentElement).color;
  x.strokeStyle = encre; x.fillStyle = encre; x.lineWidth = 1;
  return { x, W: r.width, H: r.height };
}

export function trait(x: CanvasRenderingContext2D, a: Point, b: Point) {
  x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
}
export const contour = (x: CanvasRenderingContext2D, pts: Point[]) => pts.forEach((a, i) => trait(x, a, pts[(i + 1) % pts.length]));

/** Avancée du défilement dans une section épinglée : 0 à son début, 1 à sa fin. */
export function part(el: Element) {
  const r = el.getBoundingClientRect();
  return { p: clamp(-r.top / Math.max(1, r.height - innerHeight)), vu: r.bottom > 0 && r.top < innerHeight };
}

/** Rattrape la position visée par petites fractions, légèrement : le gros du lissage est fait par la molette (lib/defilement.ts). */
export function doucement(avant: { current: number | null }, p: number) {
  let v = avant.current ?? p;
  v = calme || Math.abs(p - v) < 0.0005 ? p : v + (p - v) * 0.3;
  return (avant.current = v);
}
