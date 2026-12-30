import { Check } from "lucide-react";
import { motion } from "motion/react";
import type { ThinkingStep } from "@/hooks/useThinkingSteps";
import { cn } from "@/lib/utils";

interface AiThinkingProps {
  steps: ThinkingStep[];
  current: number;
}

/** Los pasos que la IA lleva dados. */
const AiThinking = ({ steps, current }: AiThinkingProps) => (
  <ol className="w-full space-y-1 text-sm">
    {steps.slice(0, current + 1).map(({ text }, i) => (
      <motion.li
        key={i}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={cn(
          "flex items-center gap-2.5 rounded-md px-3 py-1",
          i === current ? "bg-ai/25" : "text-muted-foreground",
        )}
      >
        {i < current ? (
          <Check className="size-4 shrink-0 text-[#5dff3b]" strokeWidth={4} />
        ) : (
          <span className="mx-0.5 size-3 shrink-0 animate-pulse rounded-full bg-ai" />
        )}
        {text}
      </motion.li>
    ))}
  </ol>
);

export default AiThinking;
