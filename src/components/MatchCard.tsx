import React from "react";
import { Match } from "../types";
import { LiveBadge } from "./LiveBadge";
import { OddsButton } from "./OddsButton";
import { getCleanLogo } from "../lib/logoHelper";

interface MatchCardProps {
  match: Match;
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection?: {
    match: Match;
    betType: "home" | "draw" | "away";
    odds: number;
  } | null;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onSelectOdds, activeSelection }) => {
  const { homeTeam, awayTeam, odds, status, minute, date, competition } = match;

  const isLive = status === "LIVE" || status === "IN_PLAY";
  
  // Format Date gracefully for Brazil locale
  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "--:--";
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    } catch {
      return "";
    }
  };

  // Helper check if this outcome is active
  const isSelected = (betType: "home" | "draw" | "away") => {
    if (!activeSelection) return false;
    return activeSelection.match.id === match.id && activeSelection.betType === betType;
  };

  return (
    <div className={`p-4 bg-neutral-950/70 border rounded-2xl relative transition-all duration-300 ${
      isLive ? "border-[#00FF00]/20 shadow-[0_4px_24px_rgba(0,255,0,0.03)]" : "border-white/5 hover:border-white/10"
    }`}>
      {/* Upper header segment: League information and status clock */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {competition.emblem && (
            <img 
              src={competition.emblem} 
              alt={competition.name}
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-full object-cover border border-white/10"
            />
          )}
          <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase truncate max-w-[200px]">
            {competition.name}
          </span>
        </div>
        
        {isLive ? (
          <LiveBadge minute={minute} />
        ) : (
          <div className="flex items-center gap-2 px-2 py-0.5 roundedbg-zinc-900 border border-white/5">
            <span className="text-[10px] font-mono text-[#00FF00] font-black uppercase tracking-wide">
              {formatDate(date)}
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-600" />
            <span className="text-[10px] font-mono text-zinc-300 font-bold">
              {formatTime(date)}
            </span>
          </div>
        )}
      </div>

      {/* Center Row Content: Home vs Away club profiles */}
      <div className="grid grid-cols-7 items-center my-4">
        {/* Home Team */}
        <div className="col-span-3 flex flex-col items-center text-center">
          <div className="p-2 bg-zinc-900/60 rounded-2xl border border-white/5 mb-2 hover:scale-105 transition-transform">
            <img 
              src={getCleanLogo(homeTeam.name, homeTeam.crest)} 
              alt={homeTeam.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 object-contain"
              onError={(e) => {
                // Fallback team icon
                (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop";
              }}
            />
          </div>
          <span className="text-xs font-black text-neutral-100 tracking-tight leading-tight uppercase line-clamp-1">
            {homeTeam.name}
          </span>
        </div>

        {/* Dynamic Center Score vs "X" marker */}
        <div className="col-span-1 flex flex-col items-center justify-center">
          {isLive ? (
            <div className="flex flex-col items-center justify-center">
              <span className="text-xl font-mono font-black text-white px-2 py-1 bg-zinc-900 rounded-xl border border-[#00FF00]/30 shadow-[0_0_8px_rgba(0,255,0,0.1)]">
                {match.score?.fullTime?.home ?? 0} : {match.score?.fullTime?.away ?? 0}
              </span>
              <span className="text-[8px] font-mono tracking-widest text-zinc-500 font-bold mt-1 uppercase">
                Placar
              </span>
            </div>
          ) : (
            <span className="text-xs font-mono text-zinc-600 select-none font-bold uppercase">
              VS
            </span>
          )}
        </div>

        {/* Away Team */}
        <div className="col-span-3 flex flex-col items-center text-center">
          <div className="p-2 bg-zinc-900/60 rounded-2xl border border-white/5 mb-2 hover:scale-105 transition-transform">
            <img 
              src={getCleanLogo(awayTeam.name, awayTeam.crest)} 
              alt={awayTeam.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 object-contain"
              onError={(e) => {
                // Fallback team icon
                (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1540747737956-378724044282?w=80&fit=crop";
              }}
            />
          </div>
          <span className="text-xs font-black text-neutral-100 tracking-tight leading-tight uppercase line-clamp-1">
            {awayTeam.name}
          </span>
        </div>
      </div>

      {/* Lower Row Panel: Odds and Price actions */}
      <div className="mt-4 pt-3 border-t border-white/5 space-y-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">
            Mercado 1X2 Principal
          </span>
          <span className="text-[8px] font-mono text-[#00FF00] tracking-widest uppercase">
            Retorno Garantido
          </span>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <OddsButton
            label="Casa"
            value={odds?.home ?? 2.05}
            active={isSelected("home")}
            onClick={() => onSelectOdds(match, "home", odds?.home ?? 2.05)}
          />
          <OddsButton
            label="Empate"
            value={odds?.draw ?? 3.25}
            active={isSelected("draw")}
            onClick={() => onSelectOdds(match, "draw", odds?.draw ?? 3.25)}
          />
          <OddsButton
            label="Fora"
            value={odds?.away ?? 3.75}
            active={isSelected("away")}
            onClick={() => onSelectOdds(match, "away", odds?.away ?? 3.75)}
          />
        </div>
      </div>
    </div>
  );
}
export default MatchCard;
