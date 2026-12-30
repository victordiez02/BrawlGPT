import { type ComponentProps, useEffect, useRef, useState } from "react";
import type { Trace } from "@/lib/circuits";
import { cn } from "@/lib/utils";
import Circuit from "./Circuit";

interface CircuitFieldProps extends Omit<
  ComponentProps<typeof Circuit>,
  "traces" | "className"
> {
  /** Los cables para un hueco de este tamaño. */
  draw: (width: number, height: number) => Trace[];
  /** Tamaño y sitio; el color del cable, con `text-*`. */
  className?: string;
}

/** Cables que se dibujan a la medida del sitio que ocupan. */
const CircuitField = ({ draw, className, ...props }: CircuitFieldProps) => {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // jsdom no lo tiene: en los tests no se dibujan.
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: contentRect.width, height: contentRect.height }),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none text-ink", className)}
    >
      {size.width > 0 && (
        <Circuit
          traces={draw(size.width, size.height)}
          className="text-inherit"
          {...props}
        />
      )}
    </svg>
  );
};

export default CircuitField;
