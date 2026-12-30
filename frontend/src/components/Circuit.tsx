import type { Trace } from "@/lib/circuits";
import { cn } from "@/lib/utils";

interface CircuitProps {
  traces: Trace[];
  /** Grosor del cable: la luz y los nodos van en proporción. */
  width?: number;
  /** Cables largos: pulsos sueltos que viajan, en vez de un chorro. */
  isLong?: boolean;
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
  isLong = false,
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
        {traces.map(({ wire, delay = 0 }, i) => (
          <g key={i}>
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
              strokeDasharray={isLong ? "12 88" : "22 28"}
              strokeWidth={width * 0.4}
              style={{ animationDelay: `-${delay}s` }}
              className={cn(
                flow,
                current,
                isLong ? "[animation-duration:5s]" : "[animation-duration:6s]",
                isBusy && "opacity-0",
              )}
            />
            <path
              d={wire}
              pathLength={100}
              strokeDasharray={isLong ? "20 30" : "30 20"}
              strokeWidth={width * 0.5}
              className={cn(
                flow,
                current,
                glow,
                isLong
                  ? "[animation-duration:1.2s]"
                  : "[animation-duration:0.6s]",
                !isBusy && "opacity-0",
              )}
            />
          </g>
        ))}
      </g>
      {traces.map(
        ({ node }, i) =>
          node && (
            <g key={i}>
              <circle
                cx={node[0]}
                cy={node[1]}
                r={width * 0.8}
                fill="currentColor"
              />
              <circle
                cx={node[0]}
                cy={node[1]}
                r={width * 0.38}
                className={cn(
                  isAlert ? "fill-destructive" : "fill-ai",
                  isBusy && "animate-pulse",
                )}
              />
            </g>
          ),
      )}
    </g>
  );
};

export default Circuit;
