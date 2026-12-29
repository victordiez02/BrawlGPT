import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Brain,
  DraftingCompass,
  HelpCircle,
  ListOrdered,
  type LucideIcon,
  MousePointerClick,
  Swords,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

// Los textos están en i18n, con el prefijo `help_`.
const STEPS = ["map", "team", "ban", "simulate", "generate"];
const CONTROLS = ["left_click", "right_click", "drag", "recommendations"];
const PHASES = [1, 2, 3, 4];
const TIPS = ["percentage", "medals", "apply", "reset", "experiment"];

const HelpDialog = () => {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger className="btn-hud" aria-label={t("help")}>
        <HelpCircle className="size-5" />
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Swords />
            {t("help_title")}
          </DialogTitle>
          <DialogDescription>{t("help_subtitle")}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6 text-sm">
            <HelpSection icon={Brain} title={t("help_ai")}>
              <p className="leading-relaxed">{t("help_ai_desc")}</p>
            </HelpSection>

            <HelpSection icon={DraftingCompass} title={t("help_steps")}>
              <ol className="space-y-3">
                {STEPS.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-brawl-blue text-white">
                      {i + 1}
                    </span>
                    <HelpItem name={`step_${step}`} />
                  </li>
                ))}
              </ol>
            </HelpSection>

            <HelpSection icon={MousePointerClick} title={t("help_controls")}>
              <div className="grid gap-4 md:grid-cols-2">
                {CONTROLS.map((control) => (
                  <HelpItem key={control} name={`control_${control}`} />
                ))}
              </div>
            </HelpSection>

            <HelpSection icon={ListOrdered} title={t("help_phases")}>
              <ol className="list-inside list-decimal space-y-2">
                {PHASES.map((phase) => (
                  <li key={phase}>{t(`help_phase_${phase}`)}</li>
                ))}
              </ol>
            </HelpSection>

            <HelpSection icon={Swords} title={t("help_tips")}>
              <ul className="list-inside list-disc space-y-2">
                {TIPS.map((tip) => (
                  <li key={tip}>{t(`help_tip_${tip}`)}</li>
                ))}
              </ul>
            </HelpSection>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

interface HelpSectionProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

const HelpSection = ({ icon: Icon, title, children }: HelpSectionProps) => (
  <section className="rounded-xl border-2 border-foreground bg-muted p-4">
    <h3 className="mb-3 flex items-center gap-2 text-lg">
      <Icon className="text-accent" />
      {title}
    </h3>
    {children}
  </section>
);

const HelpItem = ({ name }: { name: string }) => {
  const { t } = useTranslation();
  return (
    <div>
      <p className="font-bold">{t(`help_${name}`)}</p>
      <p className="text-muted-foreground">{t(`help_${name}_desc`)}</p>
    </div>
  );
};

export default HelpDialog;
