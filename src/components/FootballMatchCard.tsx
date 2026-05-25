import React from "react";
import { Match } from "../types";
import { motion } from "framer-motion";
import { Star, ShieldAlert, Award, TrendingUp, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getCleanLogo } from "../lib/logoHelper";

interface FootballMatchCardProps {
  match: Match;
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection: {
    match: Match;
    betType: "home" | "draw" | "away";
  } | null;
  onOpenDetails?: (match: Match) => void;
}

export const FootballMatchCard: React.FC<FootballMatchCardProps> = ({ 
  match, 
  onSelectOdds, 
  activeSelection,
  onOpenDetails 
}) => {
  const { profile, toggleFavorite } = useAuth();
  const isHomeFavorite = profile?.favorites.includes(match.homeTeam.name) || false;
  const isAwayFavorite = profile?.favorites.includes(match.awayTeam.name) || false;

  // Render safe match status
  const minutesLabel = match.status === "LIVE" ? `${match.minute}'` : 
                       match.status === "FINISHED" ? "Fim de Jogo" : "Próximo";

  // Odds fallback structure
  const odds = match.odds || { home: 1.85, draw: 3.25, away: 4.10 };

  const isSelected = (betType: "home" | "draw" | "away") => {
    if (!activeSelection) return false;
    return activeSelection.match.id === match.id && activeSelection.betType === betType;
  };

  const formattedDate = new Date(match.date).toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl flex flex-col space-y-4 shadow-xl hover:border-[#00FF00]/20 transition-all duration-200"
    >
      <div className="flex justify-between items-center pb-2 border-b border-white/10 select-none">
        <div className="flex items-center space-x-2">
          {match.competition.emblem ? (
            <img 
              src={match.competition.emblem} 
              alt={match.competition.name}
              className="w-4 h-4 object-contain rounded"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-4 h-4 rounded bg-gradient-to-br from-[#00FF00] to-[#0066FF] text-[10px] font-black text-black flex items-center justify-center">L</div>
          )}
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-wider text-neutral-400 animate-pulse">
            {match.competition.name}
          </span>
        </div>

        {/* Dynamic status indicators */}
        {match.status === "LIVE" ? (
          <div className="flex items-center space-x-1.5 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-[9px] font-black font-mono text-red-500 uppercase tracking-widest leading-none">
              AO VIVO • {minutesLabel}
            </span>
          </div>
        ) : match.status === "FINISHED" ? (
          <span className="text-[9px] font-bold font-mono text-neutral-500 bg-zinc-900 border border-white/5 px-2 py-0.5 rounded">
            FINALIZADO
          </span>
        ) : (
          <span className="text-[9px] font-bold font-mono text-[#00FF00] bg-[#00FF00]/10 border border-[#00FF00]/10 px-2 py-0.5 rounded">
            {formattedDate}
          </span>
        )}
      </div>

      {/* Main core match display */}
      <div className="grid grid-cols-12 gap-2 items-center hover:bg-white/5 rounded-xl transition-all p-1">
        {/* Home Club Team details */}
        <div className="col-span-5 flex flex-col items-center text-center space-y-1.5 relative group">
          <button 
            onClick={() => toggleFavorite(match.homeTeam.name)}
            className="absolute top-0 left-0 p-1 rounded-full text-neutral-600 hover:text-amber-400 transition-colors"
            title="Favoritar"
          >
            <Star className={`w-3.5 h-3.5 ${isHomeFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
          {match.homeTeam.crest ? (
            <img 
              src={getCleanLogo(match.homeTeam.name, match.homeTeam.crest)} 
              alt={match.homeTeam.name}
              className="w-12 h-12 object-contain group-hover:scale-105 transition-transform"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop&q=40";
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-neutral-900 border border-white/5 flex items-center justify-center font-bold text-white">
              {match.homeTeam.tla}
            </div>
          )}
          <span className="text-xs sm:text-sm font-bold text-neutral-100 max-w-[110px] break-words leading-tight">
            {match.homeTeam.shortName || match.homeTeam.name}
          </span>
        </div>

        {/* Middle Score Ticker */}
        <div className="col-span-2 flex flex-col justify-center items-center">
          {match.status === "LIVE" || match.status === "FINISHED" ? (
            <div className="flex items-center space-x-2 font-mono font-black text-lg sm:text-2xl text-white select-none">
              <span>{match.score.fullTime.home}</span>
              <span className="text-xs text-neutral-600">-</span>
              <span>{match.score.fullTime.away}</span>
            </div>
          ) : (
            <span className="p-1.5 bg-zinc-950/40 rounded-lg border border-white/5 px-2 text-[10px] font-mono text-neutral-500 font-bold">
              VS
            </span>
          )}

          {/* Detail stats trigger action */}
          {onOpenDetails && (
            <button
              type="button"
              onClick={() => onOpenDetails(match)}
              className="mt-2 text-[9px] font-mono font-bold text-[#00FF00] hover:text-white bg-[#00FF00]/5 hover:bg-[#00FF00]/15 border border-[#00FF00]/20 rounded px-1.5 py-0.5 transition-all cursor-pointer select-none"
              title="Ver Estatísticas do Jogo"
            >
              Análise 📊
            </button>
          )}

          {/* Quick stats indicator */}
          {match.status === "LIVE" && match.stats && (
            <span className="text-[8px] font-mono text-neutral-500 mt-1 uppercase text-center shrink-0">
              Shots {match.stats.shots[0]}-{match.stats.shots[1]}
            </span>
          )}
        </div>

        {/* Away Club Team details */}
        <div className="col-span-5 flex flex-col items-center text-center space-y-1.5 relative group">
          <button 
            onClick={() => toggleFavorite(match.awayTeam.name)}
            className="absolute top-0 right-0 p-1 rounded-full text-neutral-600 hover:text-amber-400 transition-colors"
            title="Favoritar"
          >
            <Star className={`w-3.5 h-3.5 ${isAwayFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
          {match.awayTeam.crest ? (
            <img 
              src={getCleanLogo(match.awayTeam.name, match.awayTeam.crest)} 
              alt={match.awayTeam.name}
              className="w-12 h-12 object-contain group-hover:scale-105 transition-transform"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1540747737956-378724044282?w=80&fit=crop&q=40";
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-neutral-900 border border-white/5 flex items-center justify-center font-bold text-white">
              {match.awayTeam.tla}
            </div>
          )}
          <span className="text-xs sm:text-sm font-bold text-neutral-100 max-w-[110px] break-words leading-tight">
            {match.awayTeam.shortName || match.awayTeam.name}
          </span>
        </div>
      </div>

      {/* Bets Selection Multipliers */}
      {match.status !== "FINISHED" ? (
        <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs font-mono font-bold select-none">
          {/* Home Win Select Option */}
          <button
            onClick={() => onSelectOdds(match, "home", odds.home || 1.85)}
            className={`flex flex-col py-2 rounded-xl transition-all duration-200 border cursor-pointer ${
              isSelected("home")
                ? "bg-[#00FF00]/10 text-[#00FF00] border-[#00FF00]/30 shadow-[0_0_12px_rgba(0,255,0,0.15)] font-black"
                : "bg-white/5 text-neutral-400 border-white/5 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="text-[9px] text-zinc-500 tracking-wider">CASA (1)</span>
            <span className="text-sm font-black text-neutral-100 mt-0.5">{odds.home.toFixed(2)}</span>
          </button>

          {/* Draw Select Option */}
          <button
            onClick={() => onSelectOdds(match, "draw", odds.draw || 3.25)}
            className={`flex flex-col py-2 rounded-xl transition-all duration-200 border cursor-pointer ${
              isSelected("draw")
                ? "bg-[#00FF00]/10 text-[#00FF00] border-[#00FF00]/30 shadow-[0_0_12px_rgba(0,255,0,0.15)] font-black"
                : "bg-white/5 text-neutral-400 border-white/5 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="text-[9px] text-zinc-500 tracking-wider">EMPATE (X)</span>
            <span className="text-sm font-black text-neutral-100 mt-0.5">{odds.draw.toFixed(2)}</span>
          </button>

          {/* Away Win Select Option */}
          <button
            onClick={() => onSelectOdds(match, "away", odds.away || 4.10)}
            className={`flex flex-col py-2 rounded-xl transition-all duration-200 border cursor-pointer ${
              isSelected("away")
                ? "bg-[#00FF00]/10 text-[#00FF00] border-[#00FF00]/30 shadow-[0_0_12px_rgba(0,255,0,0.15)] font-black"
                : "bg-white/5 text-neutral-400 border-white/5 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="text-[9px] text-zinc-500 tracking-wider">FORA (2)</span>
            <span className="text-sm font-black text-neutral-100 mt-0.5">{odds.away.toFixed(2)}</span>
          </button>
        </div>
      ) : (
        <div className="p-2 py-2.5 bg-zinc-950/30 rounded-xl border border-white/5 text-center text-xs font-mono text-neutral-500 font-bold select-none uppercase tracking-widest">
          Partida Encerrada
        </div>
      )}
    </motion.div>
  );
};
