import React from "react";

interface LiveBadgeProps {
  minute?: number;
  className?: string;
}

export function LiveBadge({ minute, className = "" }: LiveBadgeProps) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#00FF00]/10 border border-[#00FF00]/30 select-none ${className}`}>
      {/* Flashing Dot Indicator */}
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00FF00] opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00FF00]"></span>
      </span>
      <span className="text-[10px] font-black font-mono text-[#00FF00] tracking-widest uppercase">
        AO VIVO
      </span>
      {minute !== undefined && (
        <span className="text-[10px] font-mono text-zinc-300 font-bold ml-0.5">
          {minute}'
        </span>
      )}
    </div>
  );
}
export default LiveBadge;
