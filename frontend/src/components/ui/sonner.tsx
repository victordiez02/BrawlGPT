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
            "!rounded-xl !border-border !bg-card !font-sans !text-foreground !shadow-panel",
          title: "!font-semibold",
          actionButton: "!bg-primary !font-semibold !text-primary-foreground",
        },
      }}
      {...props}
    />
  );
};
