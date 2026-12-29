import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PanelHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** Lo que va a la derecha del título. */
  children?: ReactNode;
}

/** Cabecera con degradado y banda tricolor de los paneles del simulador. */
const PanelHeader = ({
  icon: Icon,
  title,
  subtitle,
  children,
}: PanelHeaderProps) => (
  <div className="relative">
    <div className="absolute inset-0 bg-gradient-to-r from-brawl-blue via-brawl-purple to-secondary opacity-90" />
    <div className="absolute inset-0 bg-brawl-grid opacity-20" />
    <div className="relative flex items-center justify-between gap-3 px-5 py-3">
      <div className="flex items-center gap-3">
        <div className="rounded-full border-[3px] border-foreground bg-brawl-gold p-2 shadow-sticker">
          <Icon size={18} className="text-amber-950" />
        </div>
        <div>
          <h2 className="font-brawl text-xl uppercase tracking-wider text-white drop-shadow-[2px_2px_0_hsl(var(--ink))] md:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="font-brawl text-xs uppercase tracking-widest text-white/85">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
    <div className="brawl-band relative h-1.5" />
  </div>
);

export default PanelHeader;
