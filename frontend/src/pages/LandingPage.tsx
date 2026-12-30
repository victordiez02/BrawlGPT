import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import CircuitLine from "@/components/CircuitLine";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { findBrawler } from "@/lib/brawlers";
import { STEP_CIRCUIT } from "@/lib/circuits";
import { cn } from "@/lib/utils";

/** Los brawlers de la portada: el del centro va delante y entra el último. */
const LINEUP = [
  { name: "Leon", delay: 0.15, className: "h-[78%] -mr-[9%]" },
  { name: "Shelly", delay: 0.55, className: "z-10 h-full" },
  { name: "El Primo", delay: 0.35, className: "h-[84%] -ml-[9%]" },
];
const STEPS = [1, 2, 3];

const LandingPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden">
      <Header />
      <main className="flex flex-1 flex-col">
        <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-x-6 px-5 pt-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col items-center text-center lg:pb-14">
            <Logo className="w-full max-w-xs sm:max-w-md lg:max-w-sm xl:max-w-md" />
            {/* Dos líneas en escalera e inclinadas, como los carteles del juego. */}
            <h1 className="mt-5 -rotate-3 text-[clamp(2.1rem,9vw,4rem)] lg:text-[clamp(3rem,4.7vw,4.25rem)]">
              <span className="block sm:-translate-x-8">
                {t("landing_title_1")}
              </span>
              <span className="mt-1 block text-primary sm:translate-x-8">
                {t("landing_title_2")}
              </span>
            </h1>
            <p className="mt-6 max-w-md text-balance text-lg leading-snug">
              {t("landing_subtitle")}
            </p>
            <Button
              asChild
              variant="primary"
              size="xl"
              className="mt-7 w-full sm:w-auto"
            >
              <Link to="/simulator">{t("cta_button")}</Link>
            </Button>
          </div>

          <div className="relative mt-8 flex h-[21rem] items-end justify-center sm:h-[30rem] lg:h-[min(39rem,calc(100dvh-15rem))]">
            {/* Foco detrás del equipo. */}
            <span className="absolute inset-0 -z-10 bg-[radial-gradient(closest-side,hsl(0_0%_100%/0.4),transparent)]" />
            {LINEUP.map(({ name, delay, className }) => (
              <motion.img
                key={name}
                src={findBrawler(name)!.model}
                alt={name}
                initial={{ opacity: 0, y: 120 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  bounce: 0.4,
                  duration: 0.8,
                  delay,
                }}
                className={cn(
                  "relative min-w-0 origin-bottom object-contain object-bottom drop-shadow-[0_6px_0_hsl(var(--ink)/0.45)]",
                  className,
                )}
              />
            ))}
          </div>
        </section>

        {/* Banda inclinada sobre la que se apoyan los brawlers. */}
        <section className="relative z-10 -mx-4 -mb-3 -mt-4 -rotate-1 border-y-[5px] bg-gradient-to-b from-[#ffd91f] to-[#ffae00] px-8 py-7">
          <ol className="mx-auto grid max-w-7xl rotate-1 gap-6 sm:grid-cols-3 sm:gap-10">
            {STEPS.map((step) => (
              <li
                key={step}
                className="relative flex items-start gap-4 text-ink"
              >
                {/* Del paso al siguiente; en móvil van uno bajo otro. */}
                {step < STEPS.length && (
                  <CircuitLine
                    drawing={STEP_CIRCUIT}
                    className="absolute -right-8 top-3 hidden h-6 w-8 sm:block"
                  />
                )}
                <span className="game-text text-5xl">{step}</span>
                <div>
                  <h2 className="text-2xl">
                    {t(`landing_step_${step}_title`)}
                  </h2>
                  <p className="mt-2 leading-snug">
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

export default LandingPage;
