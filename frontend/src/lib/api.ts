import { Brawler, findBrawler } from "./brawlers";
import type { Picks } from "./draft";
import type { GameMap } from "./maps";

export interface Suggestion {
  brawlers: Brawler[];
  probability: number;
  en: string;
  es: string;
}

/** Respuesta de `POST /draft` (backend/app/schemas.py). */
export interface DraftResponse {
  gpt_response: {
    gpt_suggestions: {
      brawlers: string[];
      probability: number;
      explanationUSA: string;
      explanationESP: string;
    }[];
  };
}

const API_URL =
  import.meta.env.VITE_BRAWLGPT_API_URL || "http://localhost:8000";
const MAX_ATTEMPTS = 3;

/** Despierta el servidor, que se apaga cuando nadie lo usa. */
export const wakeBackend = () => {
  // Si falla no importa: la petición del draft reintenta.
  fetch(`${API_URL}/health`).catch(() => {});
};

/**
 * Reintenta si el servidor no responde o aún está arrancando (503). Los fallos
 * de GPT (502) no: el backend ya los ha reintentado y cada intento cuesta dinero.
 */
const fetchWithRetry = async (
  url: string,
  init: RequestInit,
): Promise<Response> => {
  for (let attempt = 1; ; attempt++) {
    const isLast = attempt === MAX_ATTEMPTS;
    try {
      const response = await fetch(url, init);
      if (response.status !== 503 || isLast) return response;
    } catch (error) {
      if (init.signal?.aborted || isLast) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
  }
};

export const getSuggestions = async (
  map: GameMap,
  picks: Picks,
  bans: Brawler[],
  signal?: AbortSignal,
): Promise<Suggestion[]> => {
  const response = await fetchWithRetry(`${API_URL}/draft`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_BRAWLGPT_API_KEY ?? "",
    },
    body: JSON.stringify({
      selected_map: map.name,
      banned_brawlers: bans.map((brawler) => brawler.name),
      picks: picks.flatMap((brawler) => brawler?.name ?? []),
    }),
  });
  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${await response.text()}`);
  }

  const { gpt_response }: DraftResponse = await response.json();
  return gpt_response.gpt_suggestions.map((suggestion) => ({
    brawlers: suggestion.brawlers.flatMap((name) => findBrawler(name) ?? []),
    probability: suggestion.probability,
    en: suggestion.explanationUSA,
    es: suggestion.explanationESP,
  }));
};
