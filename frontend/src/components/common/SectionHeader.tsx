import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: "emerald" | "sky" | "amber" | "indigo";
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  badge,
  badgeColor = "emerald",
  action,
}) => {
  const badgeClasses = {
    emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    sky: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  }[badgeColor];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-2 border-b border-slate-800/60">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">{title}</h2>
          {badge && (
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeClasses}`}>
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
};
