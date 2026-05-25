import React, { useState } from "react";
import { Match } from "../types";
import { Calendar, Filter, CheckCircle2 } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

interface ResultsViewProps {
  matches: Match[];
  loading: boolean;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ matches, loading }) => {
  const finishedMatches = matches.filter(m => m.status === "FINISHED");
  const [selectedLeagueCode, setSelectedLeagueCode] = useState("all");
  const [searchDate, setSearchDate] = useState("");

  const leagues = [
    { code: "all", name: "Todos as Ligas" },
    { code: "BSA", name: "Brasileirão Série A" },
    { code: "PL", name: "Premier League" },
    { code: "CL", name: "Champions League" },
    { code: "PD", name: "La Liga" },
    { code: "SA", name: "Serie A" },
    { code: "BL1", name: "Bundesliga" },
    { code: "FL1", name: "Ligue 1" }
  ];

  const filteredMatches = finishedMatches.filter(m => {
    const matchesLeague = selectedLeagueCode === "all" || m.competition.code.toUpperCase() === selectedLeagueCode.toUpperCase();
    const matchesDate = !searchDate || new Date(m.date).toLocaleDateString().includes(new Date(searchDate).toLocaleDateString());
    return matchesLeague && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/10 select-none text-left">
        <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
          <CheckCircle2 className="w-5.5 h-5.5 text-[#00FF00]" /> Resultados das Partidas
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5 font-sans leading-none">
          Lista completa dos jogos concluídos e devidos pagamentos processados.
        </p>
      </div>

      {/* Modern Filter dashboard bar */}
      <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 flex flex-col sm:flex-row gap-3 items-center">
        {/* League Selector */}
        <div className="w-full sm:w-auto flex items-center space-x-2 bg-neutral-950/40 p-1 px-3.5 rounded-xl border border-white/5">
          <Filter className="w-4 h-4 text-[#00FF00]" />
          <select
            value={selectedLeagueCode}
            onChange={(e) => setSelectedLeagueCode(e.target.value)}
            className="bg-transparent text-xs text-neutral-300 font-bold border-none outline-none py-1.5 cursor-pointer pr-4"
          >
            {leagues.map(l => (
              <option key={l.code} value={l.code} className="bg-zinc-950 text-neutral-300">
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Selector */}
        <div className="w-full sm:w-auto flex items-center space-x-2 bg-neutral-950/40 p-1 px-3.5 rounded-xl border border-white/5">
          <Calendar className="w-4 h-4 text-[#00FF00]" />
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="bg-transparent text-xs text-neutral-300 font-bold border-none outline-none py-1.5 cursor-pointer"
          />
          {searchDate && (
            <button 
              onClick={() => setSearchDate("")}
              className="text-[10px] text-zinc-500 hover:text-white font-mono cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Main lists */}
      {filteredMatches.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0a0a0a] border border-white/10 text-center text-neutral-500 font-mono text-sm max-w-md mx-auto">
          Nenhum resultado finalizado encontrado com os filtros selecionados.
        </div>
      ) : (
        <div className="flex flex-col space-y-3">
          {filteredMatches.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-left shadow-lg hover:border-[#00FF00]/10 transition-colors"
            >
              {/* Left League indicators */}
              <div className="flex items-center space-x-2.5 w-full sm:w-48 shrink-0">
                <span className="text-sm">⚽</span>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-neutral-100">{m.competition.name}</span>
                  <span className="text-[10px] font-mono text-neutral-500 font-bold uppercase tracking-wider">
                    {new Date(m.date).toLocaleDateString([], { day: "2-digit", month: "2-digit" })}
                  </span>
                </div>
              </div>

              {/* Middle Score grid */}
              <div className="flex justify-center items-center gap-6 w-full sm:flex-1">
                {/* Home team */}
                <div className="flex items-center justify-end font-semibold text-xs sm:text-sm text-neutral-100 text-right flex-1 truncate max-w-[140px] gap-2">
                  <span className="truncate">{m.homeTeam.name}</span>
                  {m.homeTeam.crest && (
                    <img src={getCleanLogo(m.homeTeam.name, m.homeTeam.crest)} className="w-5 h-5 object-contain" alt="home-crest" referrerPolicy="no-referrer" />
                  )}
                </div>

                {/* Score */}
                <div className="flex items-center justify-center bg-zinc-950/60 p-1.5 px-3.5 rounded-lg border border-white/5 font-mono text-base font-black text-[#00FF00] select-none shadow-inner shrink-0 leading-none">
                  {m.score.fullTime.home}-{m.score.fullTime.away}
                </div>

                {/* Away team */}
                <div className="flex items-center justify-start font-semibold text-xs sm:text-sm text-neutral-100 text-left flex-1 truncate max-w-[140px] gap-2">
                  {m.awayTeam.crest && (
                    <img src={getCleanLogo(m.awayTeam.name, m.awayTeam.crest)} className="w-5 h-5 object-contain" alt="away-crest" referrerPolicy="no-referrer" />
                  )}
                  <span className="truncate">{m.awayTeam.name}</span>
                </div>
              </div>

              {/* Right status badge */}
              <div className="w-full sm:w-auto text-right shrink-0">
                <span className="text-[9px] font-mono font-black text-[#00FF00] bg-[#00FF00]/10 border border-[#00FF00]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Finalizado ✔️
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
