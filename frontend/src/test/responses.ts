import type { DraftResponse, SentPrompt } from "@/lib/api";

export const sentPrompt: SentPrompt = {
  request: {
    model: "test-model",
    instructions: "PHASE 1: FIRST PICK\nNobody has picked yet.",
    input: "map: {name: Double Swoosh}\n",
    reasoning: { effort: "low" },
    text: {
      format: {
        schema: {
          properties: {
            suggestions: {
              minItems: 4,
              items: {
                properties: {
                  brawlers: {
                    minItems: 1,
                    items: { enum: ["Shelly", "Colt"] },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  data: {
    map: {
      name: "Double Swoosh",
      mode: "Gem Grab",
      indestructible_walls: false,
      strategy: "Take Colt early.",
    },
    banned: [],
    ally_picks: [],
    enemy_picks: [],
    candidates: [
      { name: "Shelly", tier: "A", map_fit: "top", threats: "Colt" },
      { name: "Colt" },
    ],
  },
};

/** Respuesta del backend con una recomendación por cada lista de brawlers. */
export const draftResponse = (...options: string[][]): Response => {
  const body: DraftResponse = {
    suggestions: options.map((brawlers) => ({
      brawlers,
      probability: 80,
      en: `Why ${brawlers.join(" + ")}`,
      es: `Por qué ${brawlers.join(" + ")}`,
    })),
    prompt: sentPrompt,
  };
  return Response.json(body);
};
