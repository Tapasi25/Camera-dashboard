// components/layout/RouteCard.tsx
import { IconArrowRight, IconMapPin, IconFlag } from "@tabler/icons-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StatFilter = "all" | "running" | "stopped";

export interface RouteCardProps {
  title: string;
  from: string;
  to: string;
  borderColor?: "red" | "blue";
  stats: {
    running: number;
    stopped: number;
    theftAlert: number;
    tripsToday: number;
  };
  onViewTrip?: () => void;
  onStatClick?: (filter: StatFilter) => void;
}

// ─── Stat pill ────────────────────────────────────────────────────────────────

interface StatPillProps {
  value: number;
  label: string;
  bg: string;
  text: string;
  dot: string;
  clickable?: boolean;
  onClick?: () => void;
}

const StatPill = ({ value, label, bg, text, dot, clickable, onClick }: StatPillProps) => (
  <button
    onClick={clickable ? onClick : undefined}
    disabled={!clickable}
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${bg} ${text} transition-all duration-200 ${
      clickable ? "cursor-pointer hover:brightness-95 hover:shadow-sm active:scale-95" : "cursor-default"
    }`}
    title={clickable ? `Filter by ${label.toLowerCase()}` : undefined}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
    {value} {label}
  </button>
);

// ─── Big stat block ───────────────────────────────────────────────────────────

interface BigStatProps {
  value: number;
  label: string;
  valueColor: string;
  lightBg: string;
  clickable?: boolean;
  onClick?: () => void;
}

const BigStat = ({ value, label, valueColor, lightBg, clickable, onClick }: BigStatProps) => (
  <div
    onClick={clickable ? onClick : undefined}
    className={`
      flex flex-col items-center justify-center py-2.5 px-1
      ${lightBg} rounded-xl
      dark:bg-transparent dark:rounded-none dark:border-r dark:border-dark-border dark:last:border-r-0
      ${clickable
        ? "cursor-pointer transition-all duration-200 hover:brightness-95 active:scale-95 dark:hover:bg-dark-hover dark:hover:rounded-lg"
        : ""}
    `}
    title={clickable ? `View ${label.toLowerCase()} vehicles` : undefined}
  >
    <p className={`text-[20px] font-bold leading-none ${valueColor}`}>{value}</p>
    <p className="text-[10px] text-gray-500 dark:text-gray-500 mt-1 font-medium tracking-wide">{label}</p>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

const accentMap: Record<string, { border: string; glow: string }> = {
  red:  { border: "border-l-rose-500",  glow: "hover:shadow-rose-100  dark:hover:shadow-none" },
  blue: { border: "border-l-blue-500",  glow: "hover:shadow-blue-100  dark:hover:shadow-none" },
};

const RouteCard = ({
  title, from, to, borderColor = "red", stats, onViewTrip, onStatClick,
}: RouteCardProps) => {
  const hasStatClick = Boolean(onStatClick);
  const accent = accentMap[borderColor];

  return (
    <div className={`
      relative bg-white dark:bg-dark-card rounded-2xl
      border border-gray-100 dark:border-dark-border border-l-[3px] ${accent.border}
      p-5 flex flex-col gap-4
      shadow-sm hover:shadow-xl ${accent.glow}
      hover:-translate-y-1 hover:border-gray-200 dark:hover:border-dark-border/80
      transition-all duration-300 ease-out
    `}>

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[14px] font-bold text-slate-800 dark:text-white leading-snug tracking-tight">{title}</h3>
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          Live
        </span>
      </div>

      {/* ── Route stops ── */}
      <div className="flex flex-col gap-0 bg-slate-50 dark:bg-dark-bg/60 rounded-xl px-3 py-2.5">
        <div className="flex items-center gap-2">
          <IconMapPin size={13} className="text-blue-400 shrink-0" strokeWidth={2.5} />
          <span className="text-[12px] text-slate-600 dark:text-gray-400 font-medium">{from}</span>
        </div>
        <div className="ml-[5px] w-px h-3 bg-slate-200 dark:bg-dark-border my-0.5" />
        <div className="flex items-center gap-2">
          <IconFlag size={13} className="text-slate-500 dark:text-gray-500 shrink-0" strokeWidth={2.5} />
          <span className="text-[12px] text-slate-600 dark:text-gray-400 font-medium">{to}</span>
        </div>
      </div>

      {/* ── Stat pills + View Trip ── */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatPill value={stats.running}    label="Running" bg="bg-green-50 dark:bg-green-500/10"   text="text-green-700 dark:text-green-400"  dot="bg-green-500"  clickable={hasStatClick} onClick={() => onStatClick?.("running")} />
          <StatPill value={stats.stopped}    label="Stopped" bg="bg-orange-50 dark:bg-orange-500/10" text="text-orange-600 dark:text-orange-400" dot="bg-orange-400" clickable={hasStatClick} onClick={() => onStatClick?.("stopped")} />
          <StatPill value={stats.theftAlert} label="Alert"   bg="bg-red-50 dark:bg-red-500/10"       text="text-red-600 dark:text-red-400"      dot="bg-red-500"   clickable={hasStatClick} onClick={() => onStatClick?.("all")} />
          <StatPill value={stats.tripsToday} label="Trips"   bg="bg-violet-50 dark:bg-violet-500/10" text="text-violet-700 dark:text-violet-400" dot="bg-violet-400" clickable={false} />
        </div>
        <button
          onClick={onViewTrip}
          className="flex items-center gap-1 bg-[#161950] hover:bg-[#0e1340] dark:bg-[#465FFF] dark:hover:bg-[#3550ee] text-white rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shadow-sm hover:shadow-md active:scale-95"
        >
          View Trip
          <IconArrowRight size={11} stroke={2.5} />
        </button>
      </div>

      {/* ── Big stats row ─ light: colored cells · dark: flat numbers ── */}
      <div className="grid grid-cols-4 dark:divide-x dark:divide-dark-border dark:border dark:border-dark-border dark:rounded-xl dark:overflow-hidden">
        <BigStat value={stats.running}    label="Running"     valueColor="text-green-500"  lightBg="bg-green-50"  clickable={hasStatClick} onClick={() => onStatClick?.("running")} />
        <BigStat value={stats.stopped}    label="Stopped"     valueColor="text-orange-500" lightBg="bg-orange-50" clickable={hasStatClick} onClick={() => onStatClick?.("stopped")} />
        <BigStat value={stats.theftAlert} label="Theft Alert" valueColor="text-red-500"    lightBg="bg-red-50"    clickable={hasStatClick} onClick={() => onStatClick?.("all")} />
        <BigStat value={stats.tripsToday} label="Trips Today" valueColor="text-violet-500" lightBg="bg-violet-50" clickable={false} />
      </div>
    </div>
  );
};

export default RouteCard;
