import React from "react";

interface MetricBadgeProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon?: React.ReactNode;
}

export const MetricBadge: React.FC<MetricBadgeProps> = ({
  label,
  value,
  change,
  trend = "neutral",
  icon,
}) => {
  const trendColor = {
    up: "text-emerald-400",
    down: "text-rose-400",
    neutral: "text-slate-400",
  }[trend];

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800/80 p-3.5 flex items-center justify-between">
      <div>
        <div className="text-[11px] font-medium text-slate-400 tracking-wide uppercase">{label}</div>
        <div className="text-xl font-extrabold text-white mt-1 tracking-tight">{value}</div>
        {change && (
          <div className={`text-[10px] font-semibold mt-0.5 flex items-center gap-1 ${trendColor}`}>
            <span>{trend === "up" ? "↑" : trend === "down" ? "↓" : "•"}</span>
            <span>{change}</span>
          </div>
        )}
      </div>
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          {icon}
        </div>
      )}
    </div>
  );
};
