import type { Trace } from "@/lib/circuits";
import { cn } from "@/lib/utils";

interface CircuitProps {
  traces: Trace[];
  /** Grosor del cable: la luz y los nodos van en proporción. */
  width?: number;
  /** La corriente va deprisa. */
  isBusy?: boolean;
  /** Se pone roja. */
  isAlert?: boolean;
  /** El color del cable, con `text-*`. */
  className?: string;
}

/**
 * Cables con corriente, para meter dentro de un SVG. Las corrientes lenta y
 * rápida van siempre en marcha y se funden, para que el cambio no dé un salto.
 */
const Circuit = ({
  traces,
  width = 6,
  isBusy = false,
  isAlert = false,
  className,
}: CircuitProps) => {
  const current = isAlert ? "stroke-destructive" : "stroke-ai";
  const glow = isAlert
    ? "drop-shadow-[0_0_2px_hsl(var(--destructive))]"
    : "drop-shadow-[0_0_2px_hsl(var(--ai))]";
  const flow = "animate-spark transition-opacity duration-500";

  return (
    <g className={cn("text-ink", className)}>
      <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
        {traces.map(({ wire }) => (
          <g key={wire}>
            <path
              d={wire}
              stroke="currentColor"
              strokeWidth={width}
              strokeLinecap="round"
            />
            <path
              d={wire}
              strokeWidth={width * 0.4}
              className={cn(current, "opacity-40")}
            />
            <path
              d={wire}
              pathLength={100}
              strokeDasharray="22 28"
              strokeWidth={width * 0.4}
              className={cn(
                flow,
                current,
                "[animation-duration:6s]",
                isBusy && "opacity-0",
              )}
            />
            <path
              d={wire}
              pathLength={100}
              strokeDasharray="30 20"
              strokeWidth={width * 0.5}
              className={cn(
                flow,
                current,
                glow,
                "[animation-duration:0.6s]",
                !isBusy && "opacity-0",
              )}
            />
          </g>
        ))}
      </g>
      {traces.map(({ wire, node: [cx, cy] }) => (
        <g key={wire}>
          <circle cx={cx} cy={cy} r={width * 0.8} fill="currentColor" />
          <circle
            cx={cx}
            cy={cy}
            r={width * 0.38}
            className={cn(
              isAlert ? "fill-destructive" : "fill-ai",
              isBusy && "animate-pulse",
            )}
          />
        </g>
      ))}
    </g>
  );
};

export default Circuit;
