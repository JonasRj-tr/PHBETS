import React from "react";
import { Match } from "../types";
import { useMatches } from "../hooks/useMatches";
import { MatchCard } from "../components/MatchCard";
import { Signal, Tv, Star, HelpCircle } from "lucide-react";

interface LiveProps {
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection?: {
    match: Match;
    betType: "home" | "draw" | "away";
    odds: number;
  } | null;
}

export function Live({ onSelectOdds, activeSelection }: LiveProps) {
  const { liveMatches, loading } = useMatches();

  return (
    <div className="space-y-6">
      {/* Immersive Dark Live View Header */}
      <div className="p-6 bg-neutral-950 border border-[#00FF00]/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_4px_30px_rgba(0,255,0,0.01)]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#00FF00]/15 border border-[#00FF00]/30 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF00]" />
            <span className="text-[9px] font-mono font-black text-[#00FF00] tracking-widest uppercase">COBERTURA LIVE</span>
          </div>
          <h2 className="text-xl font-black text-neutral-100 uppercase tracking-tight flex items-center gap-2">
            PARTIDAS <span className="text-[#00FF00]">EM ANDAMENTO</span>
          </h2>
          <p className="text-xs text-neutral-400 font-medium">
            Odds dinâmicas atualizadas a cada 15 segundos baseadas no tempo e lances do jogo.
          </p>
        </div>
        
        <div className="flex items-center gap-2 text-zinc-500 font-mono text-[10px] font-bold">
          <Tv className="w-4 h-4 text-zinc-400" />
          <span>REAL-TIME STREAMING ACTIVE</span>
        </div>
      </div>

      {/* Primary Matches Content Grid */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="p-5 bg-neutral-950 border border-white/5 rounded-2xl animate-pulse space-y-4">
                <div className="flex justify-between items-center">
                  <div className="w-1/4 h-3 bg-zinc-800 rounded" />
                  <div className="w-16 h-5 bg-zinc-800 rounded" />
                </div>
                <div className="grid grid-cols-3 py-3">
                  <div className="h-4 bg-zinc-800 rounded w-16 mx-auto" />
                  <div className="h-6 bg-zinc-800 rounded w-10 mx-auto" />
                  <div className="h-4 bg-zinc-800 rounded w-16 mx-auto" />
                </div>
                <div className="h-9 bg-zinc-800 rounded-xl" />
              </div>
            ))}
          </div>
        ) : liveMatches.length === 0 ? (
          <div className="p-12 bg-neutral-950/40 rounded-3xl border border-white/5 text-center flex flex-col items-center justify-center space-y-3">
            <div className="p-3 bg-zinc-900 rounded-full border border-white/10">
              <Star className="w-8 h-8 text-zinc-600 animate-spin" />
            </div>
            <span className="text-xs font-black text-neutral-300 uppercase tracking-widest">
              SEM JOGOS AO VIVO NESTE MOMENTO
            </span>
            <p className="text-[10px] text-zinc-500 max-w-sm leading-relaxed">
              Não há partidas de futebol oficiais em andamento agora no TheSportsDB. 
              Retorne mais tarde ou visite a página inicial para explorar e apostar nas próximas rodadas agendadas do Brasileirão!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {liveMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                onSelectOdds={onSelectOdds}
                activeSelection={activeSelection}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default Live;
