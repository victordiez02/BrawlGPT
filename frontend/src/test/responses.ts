import type { DraftResponse } from "@/lib/api";

/** Respuesta del backend con una recomendación por cada lista de brawlers. */
export const draftResponse = (...options: string[][]): Response => {
  const body: DraftResponse = {
    gpt_response: {
      gpt_suggestions: options.map((brawlers) => ({
        brawlers,
        probability: 80,
        explanationUSA: `Why ${brawlers.join(" + ")}`,
        explanationESP: `Por qué ${brawlers.join(" + ")}`,
      })),
    },
  };
  return Response.json(body);
};
