import { useCallback, useRef, useState } from "react";
import { getAIRecommendation, GPTSuggestion } from "@/lib/api";
import { GameMap } from "@/lib/maps";
import type { Team } from "@/lib/draftPhase";

export interface UseAIRecommendationsResult {
  isLoading: boolean;
  error: Error | null;
  recommendations: GPTSuggestion[] | null;
  /** Fase para la que se pidieron las recomendaciones (0 si no hay). */
  phase: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  request: (params: {
    phase: number;
    map: GameMap;
    bannedBrawlers: number[];
    firstPick: Team;
    selectedBrawlers: (number | null)[];
    /** `null` si la respuesta llegó después de un `reset`. */
  }) => Promise<GPTSuggestion[] | null>;
  reset: () => void;
}

export const useAIRecommendations = (): UseAIRecommendationsResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [recommendations, setRecommendations] = useState<
    GPTSuggestion[] | null
  >(null);
  const [isOpen, setIsOpen] = useState(true);
  const [phase, setPhase] = useState(0);
  // Identifica la petición vigente para descartar respuestas obsoletas.
  const latestRequest = useRef(0);

  const request = useCallback<UseAIRecommendationsResult["request"]>(
    async ({ phase, map, bannedBrawlers, firstPick, selectedBrawlers }) => {
      const requestId = ++latestRequest.current;
      setIsLoading(true);
      setError(null);
      setRecommendations(null);
      setIsOpen(true);
      try {
        const response = await getAIRecommendation(
          phase,
          map,
          bannedBrawlers,
          firstPick,
          selectedBrawlers,
        );
        const suggestions = response?.gpt_response?.gpt_suggestions;
        if (!suggestions) throw new Error("Unexpected API response");
        if (requestId !== latestRequest.current) return null;
        setPhase(phase);
        setRecommendations(suggestions);
        return suggestions;
      } catch (err) {
        if (requestId !== latestRequest.current) return null;
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        throw e;
      } finally {
        if (requestId === latestRequest.current) setIsLoading(false);
      }
    },
    [],
  );

  const reset = useCallback(() => {
    latestRequest.current++;
    setIsLoading(false);
    setPhase(0);
    setRecommendations(null);
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    recommendations,
    phase,
    isOpen,
    setIsOpen,
    request,
    reset,
  };
};
