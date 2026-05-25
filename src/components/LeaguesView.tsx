import React, { useState, useEffect } from "react";
import { FootballService } from "../services/footballService";
import { StandingItem, TopScorer } from "../types";
import { Loader } from "./Loader";
import { Trophy, Star, Award, ChevronRight, Table } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

export const LeaguesView: React.FC = () => {
  const [activeLeague, setActiveLeague] = useState("BSA");
  const [standings, setStandings] = useState<StandingItem[]>([]);
  const [scorers, setScorers] = useState<TopScorer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<"table" | "scorers">("table");

  const leaguesList = [
    { code: "BSA", name: "Brasileirão", emblem: "🇧🇷", realCode: "BSA" },
    { code: "PL", name: "Premier League", emblem: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", realCode: "PL" },
    { code: "CL", name: "Champions League", emblem: "🇪🇺", realCode: "CL" },
    { code: "PD", name: "La Liga", emblem: "🇪🇸", realCode: "PD" },
    { code: "SA", name: "Serie A (ITA)", emblem: "🇮🇹", realCode: "SA" },
    { code: "BL1", name: "Bundesliga", emblem: "🇩🇪", realCode: "BL1" },
    { code: "FL1", name: "Ligue 1", emblem: "🇫🇷", realCode: "FL1" }
  ];

  useEffect(() => {
    let active = true;
    const fetchLeagueData = async () => {
      setLoading(true);
      try {
        const [standingsRes, scorersRes] = await Promise.all([
          FootballService.getStandings(activeLeague),
          FootballService.getTopScorers(activeLeague)
        ]);

        if (active) {
          setStandings(standingsRes);
          setScorers(scorersRes);
        }
      } catch (err) {
        console.error("Error fetching league tables:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLeagueData();
    return () => {
      active = false;
    };
  }, [activeLeague]);

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/5 text-left select-none">
        <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
          <Trophy className="w-5.5 h-5.5 text-amber-400" /> Estatísticas dos Campeonatos
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5 font-sans leading-none">
          Classificação atualizada e artilheiros das 7 ligas premium cobertas pela PH Bet.
        </p>
      </div>

      {/* Leagues Selector Pills */}
      <div className="flex flex-wrap gap-2 pb-1 bg-transparent">
        {leaguesList.map((lg) => (
          <button
            key={lg.code}
            onClick={() => setActiveLeague(lg.code)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
              activeLeague === lg.code
                ? "bg-[#00FF00]/10 border-[#00FF00]/30 text-[#00FF00] shadow-[0_0_10px_rgba(0,255,0,0.15)]"
                : "bg-zinc-950/40 border-white/5 text-neutral-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <span className="mr-1.5 text-sm">{lg.emblem}</span>
            {lg.name}
          </button>
        ))}
      </div>

      {/* Multi toggle tabs switcher (Table vs Scorers) */}
      <div className="flex bg-neutral-900/60 p-1 rounded-xl border border-white/10 max-w-xs select-none">
        <button
          onClick={() => setActiveSubTab("table")}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === "table" ? "bg-zinc-950 text-[#00FF00] shadow-sm" : "text-neutral-400"}`}
        >
          Classificação
        </button>
        <button
          onClick={() => setActiveSubTab("scorers")}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === "scorers" ? "bg-zinc-950 text-[#00FF00] shadow-sm" : "text-neutral-400"}`}
        >
          Artilheiros
        </button>
      </div>

      {loading ? (
        <Loader size="lg" />
      ) : activeSubTab === "table" ? (
        /* TABLE CLASSIFICATION DISPLAY */
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0a0a] backdrop-blur-md shadow-xl text-left">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-white/10 bg-zinc-950/40 text-[10px] sm:text-xs font-mono font-bold text-neutral-400 uppercase tracking-widest">
                <th className="p-4 text-center w-12">Pos</th>
                <th className="p-4">Clube</th>
                <th className="p-4 text-center">P</th>
                <th className="p-4 text-center">J</th>
                <th className="p-4 text-center">V</th>
                <th className="p-4 text-center">E</th>
                <th className="p-4 text-center">D</th>
                <th className="p-4 text-center hidden sm:table-cell">Gols</th>
                <th className="p-4 text-center hidden sm:table-cell">SG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs sm:text-sm text-neutral-200">
              {standings.map((team, idx) => (
                <tr className="hover:bg-white/5 transition-colors group" key={team.team.id || idx}>
                  <td className="p-4 text-center font-mono font-black text-neutral-400 group-hover:text-[#00FF00]">
                    {team.position}
                  </td>
                  <td className="p-4 font-bold flex items-center space-x-3">
                    {team.team.crest ? (
                      <img
                        src={getCleanLogo(team.team.name, team.team.crest)}
                        className="w-5 h-5 object-contain"
                        alt="crest"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span>🛡️</span>
                    )}
                    <span className="group-hover:text-white truncate max-w-[120px] sm:max-w-[200px]">{team.team.name}</span>
                  </td>
                  <td className="p-4 text-center font-black text-[#00FF00] font-mono">
                    {team.points}
                  </td>
                  <td className="p-4 text-center font-semibold font-mono text-neutral-300">
                    {team.playedGames}
                  </td>
                  <td className="p-4 text-center font-mono text-neutral-400">{team.won}</td>
                  <td className="p-4 text-center font-mono text-neutral-400">{team.draw}</td>
                  <td className="p-4 text-center font-mono text-neutral-400">{team.lost}</td>
                  <td className="p-4 text-center font-mono text-neutral-500 hidden sm:table-cell">
                    {team.goalsFor}:{team.goalsAgainst}
                  </td>
                  <td className={`p-4 text-center font-mono hidden sm:table-cell ${team.goalDifference >= 0 ? "text-[#00FF00]" : "text-rose-400"}`}>
                    {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* SCORERS DISPLAY PANEL */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {scorers.map((sc, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 flex justify-between items-center shadow-lg hover:border-[#00FF00]/10 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center font-mono font-black text-neutral-400">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">{sc.player.name}</h4>
                  <div className="flex items-center space-x-1.5 mt-1 font-mono text-[10px] text-neutral-400 font-medium uppercase tracking-wider">
                    {sc.team.crest && (
                      <img src={getCleanLogo(sc.team.name, sc.team.crest)} className="w-3.5 h-3.5 object-contain" alt="crest-scorer" referrerPolicy="no-referrer" />
                    )}
                    <span>{sc.team.name} ({sc.player.nationality})</span>
                  </div>
                </div>
              </div>

              {/* Goals counter */}
              <div className="text-right flex flex-col items-end shrink-0">
                <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase font-black">GOLS</span>
                <span className="text-base sm:text-lg font-black font-mono text-[#00FF00] leading-none mt-1">
                  {sc.goals}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
