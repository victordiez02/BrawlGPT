import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input
    className={cn(
      // En móvil, 16 px: con menos, iOS amplía la página al escribir.
      "h-9 w-full rounded-lg border bg-muted/50 px-3 text-base transition placeholder:text-muted-foreground hover:bg-muted sm:text-sm",
      className,
    )}
    {...props}
  />
);
