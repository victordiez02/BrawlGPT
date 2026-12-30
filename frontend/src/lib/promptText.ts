export interface ListItem {
  /** "-" o el número: "1.". */
  marker: string;
  depth: number;
  text: string;
}

export type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: ListItem[] };

/**
 * Lee el formato de las instrucciones (backend/data/prompts.yaml): apartados que
 * empiezan en mayúsculas, listas con `-` o números y líneas que continúan.
 */
export const parsePrompt = (text: string): Block[] => {
  const blocks: Block[] = [];
  // Tras una línea en blanco empieza siempre otro bloque.
  let isOpen = false;

  for (const line of text.split("\n")) {
    const last = isOpen ? blocks.at(-1) : undefined;
    const item = /^(\s*)(-|\d+\.)\s+(.*)$/.exec(line);
    isOpen = line.trim() !== "";

    if (!isOpen) continue;
    if (item) {
      const [, indent, marker, content] = item;
      const entry = {
        marker,
        depth: Math.floor(indent.length / 2),
        text: content,
      };
      if (last?.kind === "list") last.items.push(entry);
      else blocks.push({ kind: "list", items: [entry] });
    } else if (/^[A-Z]{4,}/.test(line)) {
      blocks.push({ kind: "heading", text: line.trim() });
      isOpen = false;
    } else if (last?.kind === "list" && /^\s/.test(line)) {
      last.items.at(-1)!.text += ` ${line.trim()}`;
    } else if (last?.kind === "paragraph") {
      last.text += ` ${line.trim()}`;
    } else {
      blocks.push({ kind: "paragraph", text: line.trim() });
    }
  }
  return blocks;
};
