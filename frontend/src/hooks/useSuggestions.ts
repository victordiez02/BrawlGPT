import { useRef, useState } from "react";
import { getSuggestions, type Recommendation } from "@/lib/api";
import type { Brawler } from "@/lib/brawlers";
import type { Picks } from "@/lib/draft";
import type { GameMap } from "@/lib/maps";

export type SuggestionsState =
  | { status: "idle" }
  // Con el draft que se envió, que puede cambiar mientras responde.
  | { status: "loading"; phase: number; picks: Picks; bans: Brawler[] }
  | { status: "error"; phase: number; message: string }
  | ({ status: "ready"; phase: number } & Recommendation);

/** Pide recomendaciones a la IA. Solo cuenta la última petición. */
export const useSuggestions = () => {
  const [state, setState] = useState<SuggestionsState>({ status: "idle" });
  const controller = useRef<AbortController>(null);

  const request = async (
    phase: number,
    map: GameMap,
    picks: Picks,
    bans: Brawler[],
  ) => {
    controller.current?.abort();
    const { signal } = (controller.current = new AbortController());
    setState({ status: "loading", phase, picks, bans });

    let result: SuggestionsState;
    try {
      const recommendation = await getSuggestions(map, picks, bans, signal);
      result = { status: "ready", phase, ...recommendation };
    } catch (error) {
      result = { status: "error", phase, message: String(error) };
    }
    if (!signal.aborted) setState(result);
  };

  const reset = () => {
    controller.current?.abort();
    setState({ status: "idle" });
  };

  return { state, request, reset };
};
