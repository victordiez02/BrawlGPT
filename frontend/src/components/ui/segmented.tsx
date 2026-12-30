import { type ReactNode, useId } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
  /** Nombre accesible del grupo. */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: {
    value: T;
    label: ReactNode;
    /** Colores de la opción cuando está elegida. */
    active?: { pill: string; text: string };
  }[];
  className?: string;
}

const DEFAULT_ACTIVE = { pill: "bg-[#ff8a1e]", text: "text-white" };

/** Selector de una opción, con la marca que se desliza de una a otra. */
export const Segmented = <T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: SegmentedProps<T>) => {
  const id = useId();

  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      // Radix manda "" al pulsar la opción que ya está elegida.
      onValueChange={(next) => next && onChange(next as T)}
      className={cn("flex w-fit rounded-lg bg-steel p-1", className)}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        const { pill, text } = option.active ?? DEFAULT_ACTIVE;
        return (
          <ToggleGroup.Item
            key={option.value}
            value={option.value}
            className={cn(
              "relative h-7 shrink-0 rounded-md px-3 text-sm transition-colors",
              isActive ? text : "text-white/65 hover:text-white",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={id}
                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                className={cn(
                  "absolute inset-0 rounded-md shadow-[inset_0_2px_0_hsl(0_0%_100%/0.35),inset_0_-2px_0_hsl(var(--ink)/0.3)]",
                  pill,
                )}
              />
            )}
            <span className="relative flex items-center justify-center gap-1.5 whitespace-nowrap [&_svg]:size-3.5">
              {option.label}
            </span>
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
};
