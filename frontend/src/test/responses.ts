import type { DraftResponse } from "@/lib/api";

/** Respuesta del backend con una recomendación por cada lista de brawlers. */
export const draftResponse = (...options: string[][]): Response => {
  const body: DraftResponse = {
    suggestions: options.map((brawlers) => ({
      brawlers,
      probability: 80,
      en: `Why ${brawlers.join(" + ")}`,
      es: `Por qué ${brawlers.join(" + ")}`,
    })),
  };
  return Response.json(body);
};
