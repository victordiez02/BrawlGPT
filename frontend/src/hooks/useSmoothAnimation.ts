import { useEffect } from "react";
import { type TargetAndTransition, useAnimationControls } from "motion/react";
import { startOf } from "@/lib/skullPoses";

const SETTLE = { duration: 0.25, ease: "easeInOut" as const };

/**
 * Cambia de un movimiento a otro sin saltos: primero va desde donde esté hasta
 * el principio del nuevo y después lo reproduce. `beat` lo repite desde cero.
 */
export const useSmoothAnimation = (target: TargetAndTransition, beat = 0) => {
  const controls = useAnimationControls();

  useEffect(() => {
    let isCurrent = true;
    void controls.start({ ...startOf(target), transition: SETTLE }).then(() => {
      if (isCurrent) void controls.start(target);
    });
    return () => {
      isCurrent = false;
      controls.stop();
    };
  }, [controls, target, beat]);

  return controls;
};
