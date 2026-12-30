import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = ComponentProps<typeof Sonner>;

export const Toaster = (props: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border-[3px] !border-ink !bg-steel !font-sans !text-base !text-white",
          actionButton: "!bg-primary !text-ink",
        },
      }}
      {...props}
    />
  );
};
