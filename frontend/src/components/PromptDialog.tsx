import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import type { SentPrompt } from "@/lib/api";
import PromptView from "./PromptView";

type Format = "formatted" | "raw";

/** El botón y la ventana que enseñan lo que se le ha enviado a GPT. */
const PromptDialog = ({ prompt }: { prompt: SentPrompt }) => {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          aria-label={t("prompt_button_label")}
          title={t("prompt_button_label")}
          className="h-7 gap-1.5 px-2"
        >
          <ScrollText />
          <span className="lg:max-xl:sr-only">{t("prompt_button")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        closeLabel={t("close")}
        className="flex h-[85dvh] max-w-4xl flex-col overflow-hidden"
      >
        <PromptContent prompt={prompt} />
      </DialogContent>
    </Dialog>
  );
};

// Aparte, para que cada vez que se abra empiece con formato.
const PromptContent = ({ prompt }: { prompt: SentPrompt }) => {
  const { t } = useTranslation();
  const [format, setFormat] = useState<Format>("formatted");
  const { model, reasoning } = prompt.request;

  return (
    <>
      <div className="bar shrink-0 space-y-2 px-4 pb-3 pt-4 sm:px-6">
        <div className="space-y-1 pr-9">
          <DialogTitle className="text-2xl">{t("prompt_title")}</DialogTitle>
          <DialogDescription>{t("prompt_desc")}</DialogDescription>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented<Format>
            label={t("prompt_view")}
            value={format}
            onChange={setFormat}
            options={[
              { value: "formatted", label: t("prompt_formatted") },
              { value: "raw", label: t("prompt_raw") },
            ]}
          />
          <p className="text-xs text-white/60">
            {model} · reasoning: {reasoning.effort}
          </p>
        </div>
      </div>
      {/* Cada vista empieza arriba. */}
      <div key={format} className="min-h-0 flex-1 overflow-y-auto p-4 sm:px-6">
        {format === "raw" ? (
          <RawPrompt prompt={prompt} />
        ) : (
          <PromptView prompt={prompt} />
        )}
      </div>
    </>
  );
};

/** Los textos que viajan a OpenAI, sin tocar. */
const RawPrompt = ({ prompt }: { prompt: SentPrompt }) => {
  const { t } = useTranslation();
  const { instructions, input, text } = prompt.request;
  const parts = [
    {
      label: "prompt_part_instructions",
      key: "instructions",
      value: instructions,
    },
    { label: "prompt_part_input", key: "input", value: input },
    {
      label: "prompt_part_format",
      key: "text.format",
      value: JSON.stringify(text.format, null, 2),
    },
  ] as const;

  return (
    <div className="space-y-5">
      {parts.map((part) => (
        <section key={part.key}>
          <h3 className="mb-2 text-lg">
            {t(part.label)}{" "}
            <code className="font-mono text-xs normal-case text-muted-foreground [-webkit-text-stroke:0]">
              {part.key}
            </code>
          </h3>
          <pre className="whitespace-pre-wrap break-words rounded-lg bg-ink p-3 font-mono text-xs leading-relaxed tracking-normal">
            {part.value}
          </pre>
        </section>
      ))}
    </div>
  );
};

export default PromptDialog;
