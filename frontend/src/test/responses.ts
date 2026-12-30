import type { DraftResponse, SentPrompt } from "@/lib/api";

export const sentPrompt: SentPrompt = {
  request: {
    model: "test-model",
    instructions: "PHASE 1: FIRST PICK\nNobody has picked yet.",
    input: "phase: 1\npicks_to_make: 1\n",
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
    phase: 1,
    picks_to_make: 1,
    map: {
      name: "Double Swoosh",
      mode: "Gem Grab",
      indestructible_walls: false,
      recommended_picks: "Shelly, Colt",
      strategy: "Take Colt early.",
    },
    banned: [],
    ally_picks: [],
    enemy_picks: [],
    available_brawlers: [{ name: "Shelly", tier: "A" }, { name: "Colt" }],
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
