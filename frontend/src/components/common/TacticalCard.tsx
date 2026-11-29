import React from "react";

interface TacticalCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
}

export const TacticalCard: React.FC<TacticalCardProps> = ({
  children,
  className = "",
  glow = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative rounded-xl bg-slate-900/80 border border-slate-800/80 p-4 transition-all duration-200 ${
        glow ? "hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-950/20" : "hover:border-slate-700/80"
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {children}
    </div>
  );
};
