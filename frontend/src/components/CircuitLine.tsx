import type { ComponentProps } from "react";
import type { CircuitDrawing } from "@/lib/circuits";
import { cn } from "@/lib/utils";
import Circuit from "./Circuit";

interface CircuitLineProps extends Omit<
  ComponentProps<typeof Circuit>,
  "traces" | "width" | "className"
> {
  drawing: CircuitDrawing;
  /** Tamaño y sitio; el color del cable, con `text-*`. */
  className?: string;
}

/** Un cable suelto, para ponerlo en cualquier parte de la página. */
const CircuitLine = ({ drawing, className, ...props }: CircuitLineProps) => (
  <svg
    viewBox={drawing.viewBox}
    aria-hidden
    className={cn("pointer-events-none text-ink", className)}
  >
    <Circuit
      traces={drawing.traces}
      width={drawing.width}
      className="text-inherit"
      {...props}
    />
  </svg>
);

export default CircuitLine;
