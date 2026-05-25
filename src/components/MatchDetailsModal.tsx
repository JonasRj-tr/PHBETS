import React from "react";
import { Match } from "../types";
import { X, Trophy, ShieldAlert, Award, Calendar, Percent, Disc } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

interface MatchDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: Match | null;
}

export const MatchDetailsModal: React.FC<MatchDetailsModalProps> = ({ isOpen, onClose, match }) => {
  if (!isOpen || !match) return null;

  // Derive stats fallback if they don't exist
  const stats = match.stats || {
    possession: [50, 50],
    shots: [8, 6],
    fouls: [11, 10],
    corners: [5, 4],
    yellowCards: [1, 2]
  };

  const formattedDate = new Date(match.date).toLocaleDateString([], {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md" 
      />

      {/* Main glass card container */}
      <div className="relative w-full max-w-2xl bg-[#0a0a0a]/95 border border-white/10 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] max-h-[90vh] flex flex-col">
        
        {/* Neon top highlight stripe */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#00FF00] via-[#0066FF] to-[#00FF00]" />

        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
          <div className="flex items-center space-x-2">
            <Trophy className="w-4 h-4 text-[#00FF00]" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">
              {match.competition.name || "Detalhes da Partida"}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 border border-white/5 text-neutral-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 select-none flex-1">
          
          {/* Main scoreboard display hero banner */}
          <div className="p-5 rounded-2xl bg-[#121214]/65 border border-white/5 relative overflow-hidden flex flex-col items-center">
            {/* Ambient subtle light orb */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-[#00FF00]/5 blur-[70px] pointer-events-none" />

            {/* Date time block */}
            <span className="text-[9px] font-mono tracking-widest text-[#00FF00] uppercase font-bold text-center">
              📅 {formattedDate}
            </span>

            {/* Live Status indicator */}
            {match.status === "LIVE" ? (
              <div className="mt-2.5 flex items-center space-x-1.5 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/25">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span className="text-[9px] font-black font-mono text-red-400 uppercase tracking-widest leading-none">
                  AO VIVO • Tempo Real
                </span>
              </div>
            ) : (
              <span className="mt-2 text-[9px] font-bold font-mono text-neutral-400 bg-zinc-900 px-2 py-0.5 rounded uppercase border border-white/5">
                {match.status === "FINISHED" ? "Finalizado" : "Agendado"}
              </span>
            )}

            {/* Main Score & Crest grid */}
            <div className="grid grid-cols-12 gap-3 items-center w-full mt-5">
              
              {/* Home Team */}
              <div className="col-span-5 flex flex-col items-center text-center space-y-2">
                <img 
                  src={getCleanLogo(match.homeTeam.name, match.homeTeam.crest)} 
                  className="w-16 h-16 object-contain"
                  alt="crest"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop&q=40";
                  }}
                />
                <span className="text-sm font-extrabold text-white tracking-tight">{match.homeTeam.name}</span>
                <span className="text-[10px] sm:text-xs font-mono font-bold px-2 py-0.5 bg-zinc-950 border border-white/5 text-zinc-500 rounded-full">
                  Casa
                </span>
              </div>

              {/* Score text */}
              <div className="col-span-2 flex flex-col items-center justify-center">
                {match.status === "LIVE" || match.status === "FINISHED" ? (
                  <div className="flex flex-col items-center">
                    <span className="text-3xl sm:text-5xl font-black font-mono text-white tracking-tighter">
                      {match.score.fullTime.home}-{match.score.fullTime.away}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold tracking-widest mt-1">
                      PLACAR PARTIDA
                    </span>
                  </div>
                ) : (
                  <span className="text-xl font-bold font-mono text-neutral-500 bg-zinc-950 border border-white/5 px-3 py-1.5 rounded-xl">
                    VS
                  </span>
                )}
              </div>

              {/* Away Team */}
              <div className="col-span-5 flex flex-col items-center text-center space-y-2">
                <img 
                  src={getCleanLogo(match.awayTeam.name, match.awayTeam.crest)} 
                  className="w-16 h-16 object-contain"
                  alt="crest"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1540747737956-378724044282?w=80&fit=crop&q=40";
                  }}
                />
                <span className="text-sm font-extrabold text-white tracking-tight">{match.awayTeam.name}</span>
                <span className="text-[10px] sm:text-xs font-mono font-bold px-2 py-0.5 bg-zinc-950 border border-white/5 text-zinc-500 rounded-full">
                  Fora
                </span>
              </div>

            </div>
          </div>

          {/* Interactive Stat bars Comparison block */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono font-black text-[#00FF00] tracking-widest uppercase pb-1 border-b border-white/5 text-left">
              📊 Estatísticas Comparativas do Jogo
            </h4>

            {/* Stat Row template builder */}
            <div className="space-y-4 pt-1 text-left">
              
              {/* Possession bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono font-bold">
                  <span className="text-neutral-300">{stats.possession[0]}%</span>
                  <span className="text-zinc-500 uppercase text-[10px] tracking-wider">Posse de Bola</span>
                  <span className="text-neutral-300">{stats.possession[1]}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-zinc-900 border border-white/5 overflow-hidden flex">
                  <div className="h-full bg-gradient-to-r from-[#00FF00] to-emerald-400" style={{ width: `${stats.possession[0]}%` }} />
                  <div className="h-full bg-gradient-to-r from-blue-500 to-[#0066FF]" style={{ width: `${stats.possession[1]}%` }} />
                </div>
              </div>

              {/* Shots comparison */}
              <div className="space-y-1.5">
                {(() => {
                  const totalShots = (stats.shots[0] + stats.shots[1]) || 1;
                  const homeP = Math.round((stats.shots[0] / totalShots) * 100);
                  const awayP = Math.round((stats.shots[1] / totalShots) * 100);
                  return (
                    <>
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-neutral-300">{stats.shots[0]} Chutes</span>
                        <span className="text-zinc-500 uppercase text-[10px] tracking-wider">Chutes a Gol</span>
                        <span className="text-neutral-300">{stats.shots[1]} Chutes</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-900 border border-white/5 overflow-hidden flex">
                        <div className="h-full bg-gradient-to-r from-[#00FF00] to-emerald-400" style={{ width: `${homeP}%` }} />
                        <div className="h-full bg-gradient-to-r from-blue-500 to-[#0066FF]" style={{ width: `${awayP}%` }} />
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Corners comparison */}
              <div className="space-y-1.5">
                {(() => {
                  const total = (stats.corners[0] + stats.corners[1]) || 1;
                  const homeP = Math.round((stats.corners[0] / total) * 100);
                  const awayP = Math.round((stats.corners[1] / total) * 100);
                  return (
                    <>
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-neutral-300">{stats.corners[0]}</span>
                        <span className="text-zinc-500 uppercase text-[10px] tracking-wider">Escanteios</span>
                        <span className="text-neutral-300">{stats.corners[1]}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-900 border border-white/5 overflow-hidden flex">
                        <div className="h-full bg-gradient-to-r from-[#00FF00] to-emerald-400" style={{ width: `${homeP}%` }} />
                        <div className="h-full bg-gradient-to-r from-blue-500 to-[#0066FF]" style={{ width: `${awayP}%` }} />
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Fouls Comparison */}
              <div className="space-y-1.5">
                {(() => {
                  const total = (stats.fouls[0] + stats.fouls[1]) || 1;
                  const homeP = Math.round((stats.fouls[0] / total) * 100);
                  const awayP = Math.round((stats.fouls[1] / total) * 100);
                  return (
                    <>
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-neutral-300">{stats.fouls[0]} Faltas</span>
                        <span className="text-zinc-500 uppercase text-[10px] tracking-wider">Faltas Cometidas</span>
                        <span className="text-neutral-300">{stats.fouls[1]} Faltas</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-900 border border-white/5 overflow-hidden flex">
                        <div className="h-full bg-[#00FF00]/40" style={{ width: `${homeP}%` }} />
                        <div className="h-full bg-blue-500/40" style={{ width: `${awayP}%` }} />
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Yellow cards comparison */}
              <div className="space-y-1.5">
                {(() => {
                  const total = (stats.yellowCards[0] + stats.yellowCards[1]) || 1;
                  const homeP = Math.round((stats.yellowCards[0] / total) * 100);
                  const awayP = Math.round((stats.yellowCards[1] / total) * 100);
                  return (
                    <>
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-yellow-400 font-black">{stats.yellowCards[0]} 🟨</span>
                        <span className="text-zinc-500 uppercase text-[10px] tracking-wider">Cartões Amarelos</span>
                        <span className="text-yellow-400 font-black">{stats.yellowCards[1]} 🟨</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-900 border border-white/5 overflow-hidden flex">
                        <div className="h-full bg-yellow-500" style={{ width: `${homeP}%` }} />
                        <div className="h-full bg-amber-500" style={{ width: `${awayP}%` }} />
                      </div>
                    </>
                  );
                })()}
              </div>

            </div>
          </div>

          {/* Additional details about the stadium / match status */}
          <div className="p-4 rounded-xl bg-zinc-950/60 border border-white/5 text-left text-xs text-neutral-400 font-sans space-y-2">
            <span className="block font-mono font-bold text-[#00FF00] tracking-widest text-[9px] uppercase">
              ⚠️ COBERTURA DA TRANSMISSÃO PH BET
            </span>
            <p className="leading-relaxed">
              Os dados e as cotações demonstrados são alimentados e atualizados a cada 30 segundos de forma sincronizada diretamente da Rede Global PHBET. A plataforma dispõe de redundâncias inteligentes que mitigam quaisquer instabilidades.
            </p>
          </div>

        </div>

        {/* Modal Footer block */}
        <div className="p-5 border-t border-white/10 shrink-0 bg-zinc-950/40 select-none flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-gradient-to-r from-[#00FF00] to-emerald-400 hover:brightness-110 text-neutral-950 font-black text-xs uppercase rounded-xl tracking-wider transition-all scale-100 active:scale-95 cursor-pointer"
          >
            Fechar Estatísticas ⚽
          </button>
        </div>
      </div>
    </div>
  );
};
