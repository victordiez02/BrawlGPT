import { useEffect, useState } from "react";

/** Lo que dura cada reacción de la calavera. */
const DURATION = { happy: 1400, annoyed: 1000, angry: 1600 };

interface State {
  mood: keyof typeof DURATION | null;
  /** Sube con cada reacción, para repetir el movimiento si ya estaba en ella. */
  beat: number;
}

/** Una reacción pasajera de la calavera, que luego vuelve a lo suyo. */
export const useReaction = () => {
  const [state, setState] = useState<State>({ mood: null, beat: 0 });

  useEffect(() => {
    if (!state.mood) return;
    const timer = setTimeout(
      () => setState(({ beat }) => ({ mood: null, beat })),
      DURATION[state.mood],
    );
    return () => clearTimeout(timer);
  }, [state]);

  const react = (mood: keyof typeof DURATION) =>
    setState(({ beat }) => ({ mood, beat: beat + 1 }));

  return { ...state, react };
};
