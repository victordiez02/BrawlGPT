import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // La única pieza con relieve de la interfaz.
        primary:
          "rounded-xl bg-gradient-to-b from-[hsl(48_100%_62%)] to-[hsl(38_100%_50%)] font-display text-base font-normal tracking-wide text-primary-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.6),0_4px_0_hsl(30_100%_30%),0_14px_24px_-10px_hsl(40_100%_50%/0.6)] hover:brightness-105 active:translate-y-[3px] active:shadow-[inset_0_1px_0_hsl(0_0%_100%/0.6),0_1px_0_hsl(30_100%_30%)] disabled:bg-none disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
        outline: "border bg-card hover:bg-muted",
        ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
      },
      size: {
        default: "h-9 px-3",
        lg: "h-12 px-6",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "outline", size: "default" },
  },
);

interface ButtonProps
  extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = ({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) => {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...(!asChild && { type: "button" as const })}
      {...props}
    />
  );
};
