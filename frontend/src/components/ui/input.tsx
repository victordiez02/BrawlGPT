import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input
    className={cn(
      // En móvil, 16 px: con menos, iOS amplía la página al escribir.
      "h-9 w-full rounded-lg bg-steel px-3 text-base tracking-[0.015em] text-white shadow-[inset_0_3px_0_hsl(var(--ink)/0.4)] transition placeholder:text-white/60 hover:brightness-110 sm:text-sm",
      className,
    )}
    {...props}
  />
);
