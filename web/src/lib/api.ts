import { allerConnexion, sessionActuelle, useSession } from "./session";

export class ErreurApi extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Tous les appels de l'API sont des POST JSON ; la session part dans l'en-tête Authorization.
export async function api<T>(url: string, body: object = {}, { auth = true } = {}): Promise<T> {
  const s = auth ? sessionActuelle() : null;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(s ? { Authorization: `Bearer ${s.id}:${s.token}` } : {}) },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && auth) {
    useSession.getState().oublier();
    allerConnexion();
    throw new ErreurApi("connecte-toi", 401);
  }
  if (!r.ok) throw new ErreurApi(j.erreur || `Erreur ${r.status}`, r.status);
  return j as T;
}

export const plans = <T>(body: object) => api<T>("/api/plans", body);
