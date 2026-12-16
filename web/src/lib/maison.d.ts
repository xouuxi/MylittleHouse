export type PlanDessin = { pieces: unknown[] };
export function preparer(plan: unknown): PlanDessin | null;
export function dessiner(x: CanvasRenderingContext2D, largeur: number, hauteur: number, plan: PlanDessin | null, progression: number, souris?: number, vignette?: boolean): void;
export function ajuster(cv: HTMLCanvasElement): { x: CanvasRenderingContext2D; W: number; Hc: number };
