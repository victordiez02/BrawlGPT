import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PickTile from "@/components/PickTile";
import { Button } from "@/components/ui/button";
import { findBrawler } from "@/lib/brawlers";
import { getTeamTurns, LAST_TURN, type Team } from "@/lib/draft";
import { cn } from "@/lib/utils";

/** Draft de ejemplo de la portada, en orden cronológico. */
const DEMO_PICKS = ["Crow", "Frank", "Piper", "Gale", "Sandy", "Shelly"].map(
  (name) => findBrawler(name)!,
);
const STEPS = [1, 2, 3];

const LandingPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main>
        <section className="arena">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-8 lg:min-h-[calc(100dvh-13rem)] lg:grid-cols-[12rem_1fr_12rem] lg:gap-10 lg:py-10">
            <DemoTeam team="blue" />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.7 }}
              className="flex flex-col items-center text-center"
            >
              <img
                src="/resources/Logo.webp"
                alt="BrawlGPT"
                className="w-full max-w-[22rem] lg:max-w-md"
              />
              <h1 className="mt-6 max-w-xl text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
                {t("landing_title")}
              </h1>
              <p className="mt-4 max-w-lg text-balance text-base text-white/85 sm:text-lg">
                {t("landing_subtitle")}
              </p>
              <Button asChild variant="primary" size="lg" className="mt-7">
                <Link to="/simulator">
                  {t("cta_button")}
                  <ArrowRight />
                </Link>
              </Button>
            </motion.div>
            <DemoTeam team="red" />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12">
          <ol className="grid gap-8 sm:grid-cols-3 sm:gap-10">
            {STEPS.map((step) => (
              <li key={step} className="flex gap-4">
                <span className="font-display text-4xl leading-none text-highlight">
                  {step}
                </span>
                <div>
                  <h2 className="text-xl">{t(`landing_step_${step}_title`)}</h2>
                  <p className="mt-1 text-muted-foreground">
                    {t(`landing_step_${step}_desc`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </div>
  );
};

/** Los picks de un equipo, que entran en el orden real del draft. */
const DemoTeam = ({ team }: { team: Team }) => {
  const { t } = useTranslation();

  return (
    <ol className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-5">
      {getTeamTurns(team, "blue").map((turn) => (
        <motion.li
          key={turn}
          initial={{ opacity: 0, x: team === "blue" ? -48 : 48 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            bounce: 0.3,
            duration: 0.6,
            delay: 0.4 + turn * 0.22,
          }}
          className="space-y-1.5 text-center"
        >
          <PickTile
            brawler={DEMO_PICKS[turn]}
            team={team}
            className={cn(turn === LAST_TURN && "ring-4 ring-primary")}
          />
          <p
            className={cn(
              "text-xs font-medium",
              turn === LAST_TURN ? "text-primary" : "text-white/75",
            )}
          >
            {turn === LAST_TURN
              ? t("ai_pick")
              : t("pick_label", { number: turn + 1 })}
          </p>
        </motion.li>
      ))}
    </ol>
  );
};

export default LandingPage;
