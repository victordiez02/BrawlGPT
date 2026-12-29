import type { GPTSuggestion } from "@/lib/api";

export const gptResponse = (...suggestions: GPTSuggestion[]): Response =>
  new Response(
    JSON.stringify({ gpt_response: { gpt_suggestions: suggestions } }),
    { status: 200 },
  );

export const suggestion = (brawlers: string): GPTSuggestion => ({
  brawlers,
  probability: 80,
  explanationUSA: `Why ${brawlers}`,
  explanationESP: `Por qué ${brawlers}`,
});
