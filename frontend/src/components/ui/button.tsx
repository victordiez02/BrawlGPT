import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg transition disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // El botón de jugar.
        primary:
          "game-text border-[3px] bg-gradient-to-b from-[#ffe14a] to-[#ffb800] shadow-[inset_0_3px_0_hsl(0_0%_100%/0.65),inset_0_-5px_0_hsl(28_100%_45%/0.55),0_4px_0_hsl(var(--ink)/0.6)] hover:brightness-110 active:translate-y-1 active:shadow-[inset_0_3px_0_hsl(0_0%_100%/0.65),inset_0_-3px_0_hsl(28_100%_45%/0.55)] disabled:bg-none disabled:bg-steel disabled:opacity-70 disabled:shadow-none [&_svg]:drop-shadow-[0_2px_0_hsl(var(--ink))]",
        // El que llama a la IA.
        ai: "game-text border-[3px] bg-gradient-to-b from-[#ff5cf0] to-[#a422e0] shadow-[inset_0_3px_0_hsl(0_0%_100%/0.5),inset_0_-5px_0_hsl(272_80%_30%/0.6),0_4px_0_hsl(var(--ink)/0.6)] hover:brightness-110 active:translate-y-1 active:shadow-[inset_0_3px_0_hsl(0_0%_100%/0.5),inset_0_-3px_0_hsl(272_80%_30%/0.6)] disabled:bg-none disabled:bg-steel disabled:opacity-70 disabled:shadow-none",
        steel:
          "bg-steel text-sm text-white shadow-[inset_0_2px_0_hsl(0_0%_100%/0.18),inset_0_-3px_0_hsl(var(--ink)/0.45)] hover:brightness-125 active:translate-y-0.5",
      },
      size: {
        default: "h-9 px-3 [&_svg]:size-4",
        lg: "h-14 px-6 text-xl [&_svg]:size-6",
        xl: "h-[4.5rem] px-6 text-2xl sm:px-10 sm:text-3xl [&_svg]:size-8",
      },
    },
    defaultVariants: { variant: "steel", size: "default" },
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
