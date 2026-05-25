import React from "react";

interface OddsButtonProps {
  value: number;
  label: string;
  active?: boolean;
  onClick: (e: React.MouseEvent) => void;
}

export function OddsButton({ value, label, active = false, onClick }: OddsButtonProps) {
  const formattedValue = value ? value.toFixed(2) : "1.00";

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className={`relative w-full py-2.5 px-3 rounded-xl border flex flex-col items-center justify-center transition-all duration-300 font-mono tracking-tight cursor-pointer ${
        active
          ? "bg-[#00FF00]/15 border-[#00FF00] text-[#00FF00] shadow-[0_0_12px_rgba(0,255,0,0.25)] scale-[1.02]"
          : "bg-zinc-950/40 hover:bg-[#00FF00]/5 border-white/10 hover:border-[#00FF00]/40 text-neutral-200"
      }`}
    >
      <span className="text-[9px] text-zinc-400 font-sans tracking-wide uppercase font-medium mb-0.5 select-none">
        {label}
      </span>
      <span className="text-sm font-black text-white group-hover:text-[#00FF00] transition-colors">
        {formattedValue}
      </span>
      {/* Decorative Glow indicator line */}
      {active && (
        <span className="absolute bottom-0 inset-x-4 h-[2px] bg-[#00FF00] rounded-full" />
      )}
    </button>
  );
}
export default OddsButton;
