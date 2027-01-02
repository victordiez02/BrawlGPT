import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { DraftData, PromptBrawler, SentPrompt } from "@/lib/api";
import { findBrawler } from "@/lib/brawlers";
import { PHASE_TURNS } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { gameMaps, localName } from "@/lib/maps";
import { cn } from "@/lib/utils";
import { PromptText, RichText } from "./PromptText";
import { rarityColor } from "./styles";

const TIERS: Record<string, string> = {
  S: "bg-[#ff3b4e]",
  A: "bg-[#ff8a1e]",
  B: "bg-[#ffb800]",
  C: "bg-[#2fb81c]",
  D: "bg-steel",
};

/** El prompt, con caras y mapa en vez de YAML, para leerlo de un vistazo. */
const PromptView = ({ prompt }: { prompt: SentPrompt }) => {
  const { t } = useTranslation();
  const { data, request } = prompt;
  const { suggestions } = request.text.format.schema.properties;
  const { brawlers } = suggestions.items.properties;

  return (
    <div className="space-y-6">
      <MapSection data={data} picksToMake={brawlers.minItems} />

      <Section title={t("prompt_draft")}>
        <div className="grid gap-2 sm:grid-cols-3">
          <Group title={t("bans")} isEmpty={data.banned.length === 0}>
            {data.banned.map((name) => (
              <Face key={name} name={name} className="grayscale" />
            ))}
          </Group>
          <Group
            title={t("prompt_allies")}
            isEmpty={data.ally_picks.length === 0}
            className="bg-team-blue/30"
          >
            {data.ally_picks.map((ally) => (
              <Face key={ally.name} name={ally.name} />
            ))}
          </Group>
          <Group
            title={t("prompt_enemies")}
            isEmpty={data.enemy_picks.length === 0}
            className="bg-team-red/30"
          >
            {data.enemy_picks.map((enemy) => (
              <Face key={enemy.name} name={enemy.name} />
            ))}
          </Group>
        </div>
      </Section>

      <Section title={t("prompt_response")}>
        <div className="rounded-lg border-[3px] !border-ai/70 bg-muted p-3 text-sm">
          <p>{t("prompt_response_options", { total: suggestions.minItems })}</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-muted-foreground">
            <li>
              {t(
                brawlers.minItems === 1
                  ? "prompt_response_brawlers_one"
                  : "prompt_response_brawlers_two",
                { total: brawlers.items.enum.length },
              )}
            </li>
            <li>{t("prompt_response_probability")}</li>
            <li>{t("prompt_response_why")}</li>
          </ul>
        </div>
      </Section>

      <Section title={t("prompt_instructions")}>
        <PromptText text={request.instructions} />
      </Section>

      <Section
        title={t("prompt_candidates", { total: data.candidates.length })}
      >
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2">
          {data.candidates.map((brawler) => (
            <Candidate key={brawler.name} brawler={brawler} />
          ))}
        </ul>
      </Section>
    </div>
  );
};

/** Un candidato, con sus enfrentamientos y su papel en el mapa. */
const Candidate = ({ brawler }: { brawler: PromptBrawler }) => {
  const { t } = useTranslation();
  const { name, tier, categories, map_fit, note } = brawler;
  const matchups = [
    { label: "prompt_beats", names: brawler.beats, color: "text-[#5dff3b]" },
    {
      label: "prompt_loses_to",
      names: brawler.loses_to,
      color: "text-destructive",
    },
    {
      label: "prompt_threats",
      names: brawler.threats,
      color: "text-muted-foreground",
    },
  ] as const;

  return (
    <li className="flex gap-2 rounded-lg bg-muted p-2">
      <Face name={name} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex items-center gap-1.5">
          <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
          {map_fit && (
            <span className="shrink-0 rounded bg-steel px-1.5 text-xs">
              {t(`prompt_fit_${map_fit}`)}
            </span>
          )}
          {tier && (
            <span
              title={`Tier ${tier}`}
              className={cn(
                "game-text flex size-5 shrink-0 items-center justify-center rounded border-2 text-xs",
                TIERS[tier],
              )}
            >
              {tier}
            </span>
          )}
        </p>
        {categories && (
          <p className="text-xs leading-tight text-muted-foreground">
            {categories}
          </p>
        )}
        {matchups.map(
          ({ label, names, color }) =>
            names && (
              <div
                key={label}
                className={cn("flex items-center gap-1 text-xs", color)}
              >
                <span className="shrink-0">{t(label)}</span>
                <Faces names={names.split(", ")} />
              </div>
            ),
        )}
        {note && (
          <p className="text-xs leading-snug text-muted-foreground">{note}</p>
        )}
      </div>
    </li>
  );
};

interface MapSectionProps {
  data: DraftData;
  picksToMake: number;
}

const MapSection = ({ data, picksToMake }: MapSectionProps) => {
  const { t, i18n } = useTranslation();
  const map = gameMaps.find(({ name }) => name === data.map.name);
  const picked = data.ally_picks.length + data.enemy_picks.length;
  const phase = PHASE_TURNS.findIndex(([first]) => first === picked) + 1;
  const chips = [
    t("prompt_turn", { number: phase }),
    t(picksToMake === 1 ? "prompt_asks_one" : "prompt_asks_two"),
    t(data.map.indestructible_walls ? "prompt_walls_yes" : "prompt_walls_no"),
  ];

  return (
    <Section title={t("prompt_map")}>
      <div className="flex gap-3 sm:gap-4">
        {map && (
          <img
            src={map.image}
            alt=""
            onError={showPlaceholder}
            className="w-24 shrink-0 self-start rounded-lg border-[3px] bg-steel sm:w-36"
          />
        )}
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="game-text py-1 text-xl">
              {map ? localName(map, i18n.language) : data.map.name}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {map && (
                <img src={map.mode.icon} alt="" className="size-5 shrink-0" />
              )}
              {map ? localName(map.mode, i18n.language) : data.map.mode}
            </p>
          </div>
          <ul className="flex flex-wrap gap-1.5 text-xs">
            {chips.map((chip) => (
              <li key={chip} className="rounded-md bg-steel px-2 py-1">
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {data.map.strategy && (
        <div className="mt-3 rounded-lg bg-muted p-3">
          <p className="mb-1.5 text-sm">{t("prompt_strategy")}</p>
          <p className="text-sm leading-7 text-muted-foreground">
            <RichText text={data.map.strategy} />
          </p>
        </div>
      )}
    </Section>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section>
    <h3 className="mb-2.5 text-lg">{title}</h3>
    {children}
  </section>
);

interface GroupProps {
  title: string;
  isEmpty: boolean;
  className?: string;
  children: ReactNode;
}

const Group = ({ title, isEmpty, className, children }: GroupProps) => {
  const { t } = useTranslation();
  return (
    <div className={cn("rounded-lg bg-muted p-2.5", className)}>
      <h4 className="mb-2 text-sm">{title}</h4>
      {isEmpty ? (
        <p className="text-xs text-muted-foreground">{t("prompt_none")}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">{children}</div>
      )}
    </div>
  );
};

/** La cara de un brawler, con su nombre al pasar por encima. */
const Face = ({ name, className }: { name: string; className?: string }) => {
  const brawler = findBrawler(name);
  return (
    <img
      src={brawler?.image ?? "/placeholder.svg"}
      alt={name}
      title={name}
      loading="lazy"
      onError={showPlaceholder}
      className={cn(
        "size-10 shrink-0 rounded-md border-2 object-cover",
        brawler && rarityColor[brawler.rarity],
        className,
      )}
    />
  );
};

const Faces = ({ names }: { names: string[] }) => (
  <span className="flex flex-wrap gap-0.5">
    {names.map((name) => (
      <Face key={name} name={name} className="size-6 rounded border" />
    ))}
  </span>
);

export default PromptView;
