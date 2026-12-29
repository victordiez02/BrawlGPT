import { useCallback, useState } from "react";
import { getAIRecommendation, GPTSuggestion } from "@/lib/api";
import { GameMap } from "@/lib/maps";
import type { Team } from "@/lib/draftPhase";

export interface UseAIRecommendationsResult {
  isLoading: boolean;
  error: Error | null;
  recommendations: GPTSuggestion[] | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  request: (params: {
    phase: number;
    map: GameMap;
    bannedBrawlers: number[];
    firstPick: Team;
    selectedBrawlers: (number | null)[];
  }) => Promise<GPTSuggestion[]>;
  reset: () => void;
}

export const useAIRecommendations = (): UseAIRecommendationsResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [recommendations, setRecommendations] = useState<
    GPTSuggestion[] | null
  >(null);
  const [isOpen, setIsOpen] = useState(true);

  const request = useCallback<UseAIRecommendationsResult["request"]>(
    async ({ phase, map, bannedBrawlers, firstPick, selectedBrawlers }) => {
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
        setRecommendations(suggestions);
        return suggestions;
      } catch (err) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        throw e;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setRecommendations(null);
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    recommendations,
    isOpen,
    setIsOpen,
    request,
    reset,
  };
};
