import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ChevronRight, Cpu, Swords, Target, Wand2 } from "lucide-react";
import Footer from "@/components/Footer";
import Toolbar from "@/components/Toolbar";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: Target, color: "bg-brawl-blue text-white" },
  { icon: Wand2, color: "bg-primary text-primary-foreground" },
  { icon: Cpu, color: "bg-brawl-red text-white" },
];

const LandingPage = () => {
  const { t } = useTranslation();

  return (
    <div className="app-shell min-h-screen overflow-hidden">
      <Toolbar />
      <div className="brawl-band h-1.5 border-b-2 border-[hsl(var(--ink))]" />

      <header className="container mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 pb-16 pt-12 text-center sm:pb-24 sm:pt-16">
        <img
          src="/resources/Logo.png"
          alt="BrawlGPT"
          className="drop-bs-lg w-full max-w-2xl animate-comic-pop"
        />
        <div className="glass-panel max-w-2xl animate-fade-in px-6 py-4">
          <p className="font-brawl text-lg uppercase tracking-wide text-primary sm:text-xl">
            {t("landing_subtitle_1")}
          </p>
          <p className="mt-1 text-sm text-foreground/80 sm:text-base">
            {t("landing_subtitle_2")}
          </p>
        </div>
        <Button
          asChild
          variant="ai"
          size="lg"
          className="bs-shine group tracking-widest"
        >
          <Link to="/simulator">
            <Swords />
            {t("cta_button")}
            <ChevronRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </header>

      <section className="container mx-auto grid max-w-6xl gap-x-6 gap-y-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(({ icon: Icon, color }, i) => (
          <article key={i} className="glass-panel p-6 pt-12">
            <span
              className={`absolute -top-5 left-6 flex size-12 items-center justify-center rounded-xl border-[3px] border-[hsl(var(--ink))] font-brawl text-xl shadow-sticker ${color}`}
            >
              {i + 1}
            </span>
            <span className="absolute -top-5 right-6 flex size-12 items-center justify-center rounded-xl border-[3px] border-[hsl(var(--ink))] bg-card text-primary shadow-sticker-sm">
              <Icon />
            </span>
            <h3 className="mb-2 text-2xl uppercase">
              {t(`landing_step_${i + 1}_title`)}
            </h3>
            <p className="text-sm text-foreground/85 sm:text-base">
              {t(`landing_step_${i + 1}_desc`)}
            </p>
          </article>
        ))}
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
