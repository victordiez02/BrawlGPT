import { brawlers, findBrawler } from "@/lib/brawlers";
import { showPlaceholder } from "@/lib/images";
import { parsePrompt } from "@/lib/promptText";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Parte el texto en los nombres de brawler y en `código`. Los largos, antes.
const TOKENS = new RegExp(
  `(\`[^\`]+\`|(?<![\\w-])(?:${brawlers
    .map(({ name }) => name)
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|")})(?![\\w-]))`,
);

/** El nombre de un brawler con su cara delante. */
export const BrawlerChip = ({ name }: { name: string }) => (
  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-steel py-0.5 pl-0.5 pr-1.5 align-middle leading-none text-white">
    <img
      src={findBrawler(name)?.image ?? "/placeholder.svg"}
      alt=""
      loading="lazy"
      onError={showPlaceholder}
      className="size-5 rounded"
    />
    {name}
  </span>
);

/** Texto del prompt con las caras de los brawlers que nombra. */
export const RichText = ({ text }: { text: string }) =>
  // `split` con grupo deja lo encontrado en las posiciones impares.
  text.split(TOKENS).map((part, i) => {
    if (i % 2 === 0) return part;
    return part.startsWith("`") ? (
      <code
        key={i}
        className="rounded bg-ink px-1 py-0.5 font-mono text-xs tracking-normal text-white"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <BrawlerChip key={i} name={part} />
    );
  });

/** Las instrucciones, con sus apartados y listas en vez de guiones. */
export const PromptText = ({ text }: { text: string }) => (
  <div className="space-y-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
    {parsePrompt(text).map((block, i) => {
      if (block.kind === "heading") {
        return (
          <h4 key={i} className="pt-2 text-white first:pt-0">
            {block.text}
          </h4>
        );
      }
      if (block.kind === "paragraph") {
        return (
          <p key={i}>
            <RichText text={block.text} />
          </p>
        );
      }
      return (
        <ul key={i} className="space-y-1">
          {block.items.map((item, j) => (
            <li
              key={j}
              style={{ marginLeft: `${item.depth * 1.25}rem` }}
              className="flex gap-2"
            >
              <span className="w-4 shrink-0 text-right text-primary">
                {item.marker === "-" ? "•" : item.marker}
              </span>
              <span className="min-w-0">
                <RichText text={item.text} />
              </span>
            </li>
          ))}
        </ul>
      );
    })}
  </div>
);
