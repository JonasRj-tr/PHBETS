import React, { useState } from "react";
import { Match } from "../types";
import { FootballMatchCard } from "./FootballMatchCard";
import { Loader } from "./Loader";
import { MatchDetailsModal } from "./MatchDetailsModal";
import { Smartphone, Activity, BarChart3, AlertCircle } from "lucide-react";

interface LiveViewProps {
  matches: Match[];
  loading: boolean;
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection: {
    match: Match;
    betType: "home" | "draw" | "away";
  } | null;
}

export const LiveView: React.FC<LiveViewProps> = ({ matches, loading, onSelectOdds, activeSelection }) => {
  const liveMatches = matches.filter(m => m.status === "LIVE" || m.status === "IN_PLAY");
  const [selectedLiveId, setSelectedLiveId] = useState<string | null>(liveMatches[0]?.id || null);

  // Stats Modal triggers
  const [selectedModalMatch, setSelectedModalMatch] = useState<Match | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleOpenStats = (match: Match) => {
    setSelectedModalMatch(match);
    setIsDetailsOpen(true);
  };

  // Active match for stats display
  const activeStatsMatch = liveMatches.find(m => m.id === (selectedLiveId || liveMatches[0]?.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 border-b border-white/5 select-none gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            Jogos Ao Vivo do Dia
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans leading-none">
            As estatísticas e placares abaixo são sincronizados e atualizados instantaneamente.
          </p>
        </div>
        <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider text-[#00FF00] bg-[#00FF00]/10 border border-[#00FF00]/10 px-2.5 py-1 rounded-full uppercase shrink-0 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" /> Transmissão de Odds Ativas
        </div>
      </div>

      {loading ? (
        <Loader size="lg" />
      ) : liveMatches.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#0a0a0a] border border-white/10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
          <AlertCircle className="w-8 h-8 text-neutral-600 mb-2.5" />
          <p className="text-sm font-semibold text-neutral-400">Nenhum Confronto Ao Vivo</p>
          <p className="text-xs text-neutral-500 max-w-xs mt-1 leading-normal font-sans">
            Não há partidas ao vivo no momento para a liga ou esporte selecionado. Acompanhe a agenda na página inicial para palpitar nos jogos de hoje e nas rodadas de amanhã!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main List */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            {liveMatches.map((m) => {
              const isSelected = activeStatsMatch?.id === m.id;
              return (
                <div 
                  key={m.id}
                  onClick={() => setSelectedLiveId(m.id)}
                  className={`cursor-pointer rounded-2xl transition-all ${
                    isSelected ? "ring-2 ring-[#00FF00]/30" : ""
                  }`}
                >
                  <FootballMatchCard
                    match={m}
                    onSelectOdds={onSelectOdds}
                    activeSelection={activeSelection}
                    onOpenDetails={handleOpenStats}
                  />
                </div>
              );
            })}
          </div>

          {/* Real-time Match Stats Board */}
          <div className="lg:col-span-5">
            {activeStatsMatch ? (
              <div className="sticky top-24 bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col space-y-4 shadow-xl text-left">
                {/* Glowing neon top indicator */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#00FF00] via-[#0066FF] to-transparent shadow-[0_0_12px_#00FF00]" />

                <div className="flex justify-between items-center select-none pb-2 border-b border-white/5 font-mono text-[10px] font-bold text-neutral-400">
                  <span className="uppercase tracking-widest flex items-center gap-1"><BarChart3 className="w-4 h-4 text-[#00FF00]" /> Estatísticas do Confronto</span>
                  <span className="text-red-400 font-black">{activeStatsMatch.minute}' Mins</span>
                </div>

                {/* Score Banner board */}
                <div className="p-3 bg-neutral-900/60 rounded-xl border border-white/5 flex justify-between items-center sm:px-6">
                  <div className="flex flex-col items-center flex-1 max-w-[40%]">
                    <span className="text-[10px] font-bold text-neutral-400 text-center truncate w-full">{activeStatsMatch.homeTeam.name}</span>
                  </div>
                  <div className="flex items-center space-x-3.5 font-mono text-xl sm:text-2xl font-black text-white shrink-0">
                    <span>{activeStatsMatch.score.fullTime.home}</span>
                    <span className="text-xs text-neutral-500">X</span>
                    <span>{activeStatsMatch.score.fullTime.away}</span>
                  </div>
                  <div className="flex flex-col items-center flex-1 max-w-[40%]">
                    <span className="text-[10px] font-bold text-neutral-400 text-center truncate w-full">{activeStatsMatch.awayTeam.name}</span>
                  </div>
                </div>

                {/* Simulated stats list */}
                {activeStatsMatch.stats && (
                  <div className="space-y-3.5 pt-2">
                    {/* Possession */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold font-mono">
                        <span className="text-neutral-300">{activeStatsMatch.stats.possession[0]}%</span>
                        <span className="text-neutral-500 uppercase tracking-widest text-[9px]">Posse de Bola</span>
                        <span className="text-neutral-300">{activeStatsMatch.stats.possession[1]}%</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-2.5 rounded-full overflow-hidden flex">
                        <div className="bg-[#00FF00] h-full shadow-[0_0_8px_#00FF00]" style={{ width: `${activeStatsMatch.stats.possession[0]}%` }} />
                        <div className="bg-zinc-800 h-full flex-1" />
                      </div>
                    </div>

                    {/* Total Shots */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold font-mono">
                        <span className="text-neutral-300">{activeStatsMatch.stats.shots[0]}</span>
                        <span className="text-neutral-500 uppercase tracking-widest text-[9px]">Chutes a Gol</span>
                        <span className="text-neutral-300">{activeStatsMatch.stats.shots[1]}</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-[#00FF00] h-full" 
                          style={{ width: `${(activeStatsMatch.stats.shots[0] / Math.max(1, activeStatsMatch.stats.shots[0] + activeStatsMatch.stats.shots[1])) * 100}%` }} 
                        />
                        <div className="bg-zinc-800 h-full flex-1" />
                      </div>
                    </div>

                    {/* Corners */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold font-mono">
                        <span className="text-neutral-300">{activeStatsMatch.stats.corners[0]}</span>
                        <span className="text-neutral-500 uppercase tracking-widest text-[9px]">Escanteios</span>
                        <span className="text-neutral-300">{activeStatsMatch.stats.corners[1]}</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-[#00FF00] h-full" 
                          style={{ width: `${(activeStatsMatch.stats.corners[0] / Math.max(1, activeStatsMatch.stats.corners[0] + activeStatsMatch.stats.corners[1])) * 100}%` }} 
                        />
                        <div className="bg-zinc-800 h-full flex-1" />
                      </div>
                    </div>

                    {/* Fouls */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold font-mono">
                        <span className="text-neutral-300">{activeStatsMatch.stats.fouls[0]}</span>
                        <span className="text-neutral-500 uppercase tracking-widest text-[9px]">Faltas</span>
                        <span className="text-neutral-300">{activeStatsMatch.stats.fouls[1]}</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-[#00FF00] h-full" 
                          style={{ width: `${(activeStatsMatch.stats.fouls[0] / Math.max(1, activeStatsMatch.stats.fouls[0] + activeStatsMatch.stats.fouls[1])) * 100}%` }} 
                        />
                        <div className="bg-zinc-800 h-full flex-1" />
                      </div>
                    </div>

                    {/* Yellow Cards */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold font-mono">
                        <span className="text-neutral-300">{activeStatsMatch.stats.yellowCards[0]}</span>
                        <span className="text-neutral-500 uppercase tracking-widest text-[9px]">Cartões Amarelos</span>
                        <span className="text-neutral-300">{activeStatsMatch.stats.yellowCards[1]}</span>
                      </div>
                      <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-amber-400 h-full shadow-[0_0_8px_#fbbf24]" 
                          style={{ width: `${(activeStatsMatch.stats.yellowCards[0] / Math.max(1, activeStatsMatch.stats.yellowCards[0] + activeStatsMatch.stats.yellowCards[1])) * 100}%` }} 
                        />
                        <div className="bg-zinc-800 h-full flex-1" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-[#0a0a0a] border border-white/10 text-center text-xs text-neutral-500 font-mono">
                Selecione uma partida ao vivo para acompanhar as estatísticas em tempo real!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Standalone Stats Page Modal */}
      <MatchDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        match={selectedModalMatch}
      />
    </div>
  );
};
