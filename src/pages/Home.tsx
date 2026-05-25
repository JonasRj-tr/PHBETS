import React from "react";
import { Match } from "../types";
import { useMatches } from "../hooks/useMatches";
import { MatchCard } from "../components/MatchCard";
import { Loader } from "../components/Loader";
import { Trophy, ShieldCheck, Gamepad2, ArrowUpRight, Signal } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

interface HomeProps {
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection?: {
    match: Match;
    betType: "home" | "draw" | "away";
    odds: number;
  } | null;
}

export function Home({ onSelectOdds, activeSelection }: HomeProps) {
  const { matches, standings, loading, error } = useMatches();

  // Pick up upcoming games that aren't finished yet or all scheduled ones
  const upcomingMatches = matches.filter(m => m.status !== "FINISHED");

  return (
    <div className="space-y-6">
      {/* Banner Promocional Estilo Betano */}
      <div className="relative p-6 rounded-3xl overflow-hidden border border-white/5 bg-gradient-to-r from-neutral-950 via-zinc-900 to-black select-none">
        <div className="absolute top-0 right-0 w-[200px] h-full opacity-10 bg-no-repeat bg-contain bg-center pointer-events-none" 
             style={{ backgroundImage: "url('https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=300&fit=crop&q=80')" }} />
        
        <div className="relative z-10 max-w-md space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#00FF00]/10 border border-[#00FF00]/30">
            <Signal className="w-3 h-3 text-[#00FF00]" />
            <span className="text-[9px] font-mono font-black text-[#00FF00] tracking-widest uppercase">REAL-TIME SYNCED</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-neutral-100 uppercase tracking-tight leading-none leading-tight">
            CAMPEONATO BRASILEIRO <span className="text-[#00FF00]">ODDS REAIS</span>
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed font-medium">
            Apostas automáticas cruzando TheSportsDB e The Odds API com liquidação instantânea no seu saldo.
          </p>
        </div>
      </div>

      {/* Error alert message widget */}
      {error && (
        <div className="p-3 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-400 font-mono flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid container layout splitting Main Board and League Standings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Main list of Scheduled Upcoming Matches (Col spans 7) */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-black tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4 text-[#00FF00]" /> PRÓXIMAS PARTIDAS
            </h3>
            <span className="text-[10px] font-mono text-zinc-500">
              Total: {upcomingMatches.length} jogos
            </span>
          </div>

          {loading ? (
            /* Loading Skeletons ordered by user */
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="p-5 bg-[#0a0a0a]/60 border border-white/5 rounded-2xl animate-pulse space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="h-3 bg-zinc-800 rounded w-1/3" />
                    <div className="h-5 bg-zinc-800 rounded-md w-16" />
                  </div>
                  <div className="grid grid-cols-3 items-center justify-center py-2">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-10 h-10 bg-zinc-800 rounded-full" />
                      <div className="h-3 bg-zinc-800 rounded w-16" />
                    </div>
                    <div className="h-4 bg-zinc-800 rounded w-8 mx-auto" />
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-10 h-10 bg-zinc-800 rounded-full" />
                      <div className="h-3 bg-zinc-800 rounded w-16" />
                    </div>
                  </div>
                  <div className="h-9 bg-zinc-800 rounded-xl mt-3 w-full" />
                </div>
              ))}
            </div>
          ) : upcomingMatches.length === 0 ? (
            <div className="p-8 bg-neutral-950/40 rounded-2xl border border-white/5 text-center flex flex-col items-center justify-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-neutral-600" />
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                Nenhum jogo disponível no momento
              </span>
              <p className="text-[10px] text-zinc-500 max-w-sm">
                Os jogos planejados do Brasileirão aparecerão aqui conforme as novas rodadas são geradas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {upcomingMatches.map((m) => (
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

        {/* Right side: Standings Leaderboard table index (Col spans 5) */}
        <div className="xl:col-span-5 space-y-4">
          <h3 className="text-xs font-mono font-black tracking-widest text-neutral-300 uppercase flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-[#00FF00]" /> CLASSIFICAÇÃO SÉRIE A
          </h3>

          <div className="p-4 bg-neutral-950 border border-white/5 rounded-2xl overflow-hidden">
            {standings.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
                <Loader size="sm" />
                <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
                  Carregando Tabela Realtime
                </span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse select-none">
                  <thead>
                    <tr className="border-b border-white/5 text-[9px] font-mono text-zinc-500 tracking-wider">
                      <th className="pb-2 font-black text-center w-8">#</th>
                      <th className="pb-2 font-black pl-2">CLUBE</th>
                      <th className="pb-2 text-center font-bold">P</th>
                      <th className="pb-2 text-center font-bold">J</th>
                      <th className="pb-2 text-center font-bold">V</th>
                      <th className="pb-2 text-center font-bold">SG</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {standings.slice(0, 12).map((item, index) => {
                      // Style leading spots colors
                      const isTop4 = item.position <= 4;
                      const isRelegation = item.position >= 10;
                      
                      return (
                        <tr key={item.team.id} className="text-[11px] hover:bg-white/5 transition-colors group">
                          {/* Position index badge */}
                          <td className="py-2.5 text-center">
                            <span className={`inline-flex w-4 h-4 rounded-full items-center justify-center font-bold text-[10px] ${
                              isTop4 
                                ? "bg-[#00FF00]/10 text-[#00FF00]" 
                                : isRelegation 
                                  ? "bg-red-900/10 text-red-400" 
                                  : "text-zinc-400"
                            }`}>
                              {item.position}
                            </span>
                          </td>
                          {/* Team logo badge name */}
                          <td className="py-2.5 pl-2 font-bold font-sans text-neutral-200">
                            <div className="flex items-center gap-2">
                              <img 
                                src={getCleanLogo(item.team.name, item.team.crest)} 
                                alt={item.team.name}
                                referrerPolicy="no-referrer"
                                className="w-5 h-5 object-contain"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop";
                                }}
                              />
                              <span className="truncate group-hover:text-white transition-colors uppercase font-black text-[10px]">
                                {item.team.name}
                              </span>
                            </div>
                          </td>
                          {/* Points */}
                          <td className="py-2.5 text-center font-black text-[#00FF00]">
                            {item.points}
                          </td>
                          {/* Played games */}
                          <td className="py-2.5 text-center font-semibold text-zinc-400">
                            {item.playedGames}
                          </td>
                          {/* Wins */}
                          <td className="py-2.5 text-center text-zinc-300">
                            {item.won}
                          </td>
                          {/* Goal Difference */}
                          <td className={`py-2.5 text-center font-medium ${item.goalDifference >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                            {item.goalDifference > 0 ? `+${item.goalDifference}` : item.goalDifference}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-[8px] text-zinc-500 font-mono font-bold tracking-widest uppercase">
                  <span>Libertadores (G4)</span>
                  <span>Série A 2026</span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
export default Home;
