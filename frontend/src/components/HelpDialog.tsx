import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Los textos están en i18n, con el prefijo `help_`.
const STEPS = ["map", "team", "ban", "simulate", "generate"];
const CONTROLS = ["left_click", "right_click", "drag", "recommendations"];
const PHASES = [1, 2, 3, 4];
const TIPS = ["percentage", "reset", "experiment"];

const HelpDialog = () => {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost">
          <CircleHelp />
          <span className="sr-only sm:not-sr-only">{t("help")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t("close")} className="space-y-8 p-6 sm:p-8">
        <div className="space-y-2 pr-8">
          <DialogTitle>{t("help_title")}</DialogTitle>
          <DialogDescription>{t("help_ai_desc")}</DialogDescription>
        </div>

        <HelpSection title={t("help_steps")}>
          <ol className="space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="w-5 shrink-0 font-display text-lg leading-tight text-highlight">
                  {i + 1}
                </span>
                <HelpItem name={`step_${step}`} />
              </li>
            ))}
          </ol>
        </HelpSection>

        <HelpSection title={t("help_controls")}>
          <div className="grid gap-4 sm:grid-cols-2">
            {CONTROLS.map((control) => (
              <HelpItem key={control} name={`control_${control}`} />
            ))}
          </div>
        </HelpSection>

        <HelpSection title={t("help_phases")}>
          <ol className="list-inside list-decimal space-y-1.5 text-muted-foreground">
            {PHASES.map((phase) => (
              <li key={phase}>{t(`help_phase_${phase}`)}</li>
            ))}
          </ol>
        </HelpSection>

        <HelpSection title={t("help_tips")}>
          <ul className="list-inside list-disc space-y-1.5 text-muted-foreground">
            {TIPS.map((tip) => (
              <li key={tip}>{t(`help_tip_${tip}`)}</li>
            ))}
          </ul>
        </HelpSection>
      </DialogContent>
    </Dialog>
  );
};

interface HelpSectionProps {
  title: string;
  children: ReactNode;
}

const HelpSection = ({ title, children }: HelpSectionProps) => (
  <section className="text-sm">
    <h3 className="mb-3 text-lg">{title}</h3>
    {children}
  </section>
);

const HelpItem = ({ name }: { name: string }) => {
  const { t } = useTranslation();
  return (
    <div>
      <p className="font-semibold">{t(`help_${name}`)}</p>
      <p className="text-muted-foreground">{t(`help_${name}_desc`)}</p>
    </div>
  );
};

export default HelpDialog;
