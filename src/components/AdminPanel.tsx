import React, { useState, useEffect } from "react";
import { Match, UserProfile, Bet } from "../types";
import { FootballService } from "../services/footballService";
import { FirebaseService } from "../services/firebaseService";
import { Loader } from "./Loader";
import { ShieldAlert, Users, TrendingUp, HelpCircle, Gamepad2, Settings, RefreshCw, Layers } from "lucide-react";

interface AdminPanelProps {
  matches: Match[];
  onRefreshMatches: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ matches, onRefreshMatches }) => {
  const [panelUsers, setPanelUsers] = useState<UserProfile[]>([]);
  const [panelBets, setPanelBets] = useState<Bet[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // Form states for manual sports match launcher
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [leagueCode, setLeagueCode] = useState("BSA");
  const [oddsHome, setOddsHome] = useState("2.10");
  const [oddsDraw, setOddsDraw] = useState("3.40");
  const [oddsAway, setOddsAway] = useState("3.65");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // States to adjust active match scores in real-time
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchAdminStats = async () => {
      setUsersLoading(true);
      try {
        const usersList = await FirebaseService.getRegisteredUsers();
        if (active) {
          setPanelUsers(usersList);
        }
      } catch (err) {
        console.error("Error loading admin users:", err);
      } finally {
        if (active) setUsersLoading(false);
      }
    };

    fetchAdminStats();

    // Subscribe real-time to all bets placed on the system!
    const unsubAllBets = FirebaseService.listenToAllBets((allBets) => {
      if (active) {
        setPanelBets(allBets);
      }
    });

    return () => {
      active = false;
      unsubAllBets();
    };
  }, []);

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!homeTeam || !awayTeam) {
      setFormError("Faltam campos de times.");
      return;
    }

    const leagueNameMapping: Record<string, string> = {
      BSA: "Brasileirão Série A",
      PL: "Premier League",
      CL: "Champions League",
      PD: "La Liga (Espanha)",
      SA: "Serie A (Itália)",
      BL1: "Bundesliga (Alemanha)",
      FL1: "Ligue 1 (França)"
    };

    const res = await FootballService.createMatch({
      homeTeam,
      awayTeam,
      leagueCode,
      leagueName: leagueNameMapping[leagueCode] || "Brasileirão Série A",
      oddsHome: parseFloat(oddsHome),
      oddsDraw: parseFloat(oddsDraw),
      oddsAway: parseFloat(oddsAway)
    });

    if (res) {
      setFormSuccess("Partida adicionada ao painel ao vivo!");
      setHomeTeam("");
      setAwayTeam("");
      onRefreshMatches();
    } else {
      setFormError("Ocorreu um problema ao criar a partida.");
    }
  };

  const handleUpdateScore = async (matchId: string, home: number, away: number, minute: number, status: string) => {
    setUpdatingId(matchId);
    try {
      const ok = await FootballService.setMatchScore(matchId, { home, away, minute, status });
      if (ok) {
        onRefreshMatches();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSettleBet = async (betId: string, status: "won" | "lost") => {
    try {
      await FirebaseService.settleBet(betId, status);
      // Stats reload
      const usersList = await FirebaseService.getRegisteredUsers();
      setPanelUsers(usersList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetMatchesDatabase = async () => {
    const ok = await FootballService.resetMatches();
    if (ok) {
      onRefreshMatches();
    }
  };

  // KPI Calculations
  const activeBetsCount = panelBets.filter(b => b.status === "pending").length;
  const settledBetsCount = panelBets.filter(b => b.status !== "pending").length;
  const betsPoolVal = panelBets.reduce((acc, b) => acc + b.amount, 0);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 border-b border-white/5 select-none gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5.5 h-5.5 text-purple-400" /> Painel de Controle Administrativo
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans leading-none">
            Visão total do ecossistema PH Bet, gerenciador de palpites, usuários e placares em tempo real.
          </p>
        </div>
        <button
          onClick={handleResetMatchesDatabase}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-neutral-800 text-neutral-300 border border-white/5 text-[10px] font-mono font-bold flex items-center gap-1.5 cursor-pointer uppercase transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Restaurar Partidas Padrão
        </button>
      </div>

      {/* KPI Stats Boards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="p-4 bg-[#0a0a0a] border border-white/10 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-black">Usuários Registrados</span>
          <span className="text-2xl font-black font-mono text-[#00FF00] mt-2">{panelUsers.length}</span>
        </div>

        {/* Total Bets */}
        <div className="p-4 bg-[#0a0a0a] border border-white/10 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-black">Volume de Bilhetes</span>
          <span className="text-2xl font-black font-mono text-[#00FF00] mt-2">{panelBets.length}</span>
        </div>

        {/* Bets in Resolution */}
        <div className="p-4 bg-[#0a0a0a] border border-white/10 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-black">Apostas Pendentes</span>
          <span className="text-2xl font-black font-mono text-amber-500 mt-2">{activeBetsCount}</span>
        </div>

        {/* Bets Pot Pool */}
        <div className="p-4 bg-[#0a0a0a] border border-white/10 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-black">Volume de Stakes</span>
          <span className="text-2xl font-black font-mono text-[#00FF00] mt-2">R$ {betsPoolVal.toFixed(2)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Match Generator and Matches Scores controller */}
        <div className="lg:col-span-8 space-y-6">
          {/* Real-time Match Score Adjusters */}
          <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5 select-none">
              <Gamepad2 className="w-4 h-4 text-[#00FF00]" /> Placares das partidas ativas
            </h3>

            <div className="space-y-3">
              {matches.map((m) => (
                <div 
                  key={m.id} 
                  className="p-3.5 bg-zinc-950/40 rounded-xl border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                >
                  <div className="flex-1 text-left">
                    <span className="text-[9px] font-mono font-bold text-zinc-500 block uppercase mb-1">{m.competition.name}</span>
                    <strong className="text-neutral-100">{m.homeTeam.name} VS {m.awayTeam.name}</strong>
                    <div className="flex items-center space-x-2 mt-1 font-mono text-[10px] text-zinc-400 font-bold">
                      <span>Min: {m.minute}'</span>
                      <span>•</span>
                      <span className={m.status === "LIVE" ? "text-red-400" : "text-neutral-500"}>{m.status}</span>
                    </div>
                  </div>

                  {/* Manual controls buttons group */}
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {m.status === "LIVE" && (
                      <>
                        <button
                          onClick={() => handleUpdateScore(m.id, (m.score.fullTime.home || 0) + 1, m.score.fullTime.away || 0, m.minute || 1, m.status)}
                          className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/15 font-mono text-[10px] font-black cursor-pointer"
                        >
                          + GOL Mandante
                        </button>
                        <button
                          onClick={() => handleUpdateScore(m.id, m.score.fullTime.home || 0, (m.score.fullTime.away || 0) + 1, m.minute || 1, m.status)}
                          className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/15 font-mono text-[10px] font-black cursor-pointer"
                        >
                          + GOL Visitante
                        </button>
                        <button
                          onClick={() => handleUpdateScore(m.id, m.score.fullTime.home || 0, m.score.fullTime.away || 0, m.minute || 1, "FINISHED")}
                          className="px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/15 font-mono text-[10px] font-black cursor-pointer"
                        >
                          Encerrar Partida
                        </button>
                      </>
                    )}
                    {m.status === "TIMED" && (
                      <button
                        onClick={() => handleUpdateScore(m.id, 0, 0, 1, "LIVE")}
                        className="px-2.5 py-1 rounded bg-[#00FF00] hover:bg-emerald-400 text-black font-extrabold font-mono text-[10px] uppercase cursor-pointer"
                      >
                        Iniciar Jogo
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Manual match setup launcher form */}
          <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5 select-none">
              <Settings className="w-4 h-4 text-[#00FF00]" /> Cadastrar Partida (LIVE)
            </h3>

            <form onSubmit={handleCreateMatch} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider text-neutral-400">NOME TIME MANDANTE</label>
                <input
                  type="text"
                  placeholder="Ex: Flamengo"
                  required
                  value={homeTeam}
                  onChange={(e) => setHomeTeam(e.target.value)}
                  className="bg-neutral-950/60 border border-white/10 rounded-xl px-3.5 py-2 font-semibold text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#00FF00]"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider text-neutral-400">NOME TIME VISITANTE</label>
                <input
                  type="text"
                  placeholder="Ex: Palmeiras"
                  required
                  value={awayTeam}
                  onChange={(e) => setAwayTeam(e.target.value)}
                  className="bg-neutral-950/60 border border-white/10 rounded-xl px-3.5 py-2 font-semibold text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#00FF00]"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider text-neutral-400">CAMPEONATO / LIGA</label>
                <select
                  value={leagueCode}
                  onChange={(e) => setLeagueCode(e.target.value)}
                  className="bg-neutral-950/60 border border-white/10 rounded-xl px-3.5 py-2 font-semibold text-xs text-neutral-300 focus:outline-none focus:border-[#00FF00] cursor-pointer"
                >
                  <option value="BSA">Brasileirão Série A</option>
                  <option value="PL">Premier League</option>
                  <option value="CL">Champions League</option>
                  <option value="PD">La Liga</option>
                  <option value="SA">Serie A</option>
                  <option value="BL1">Bundesliga</option>
                  <option value="FL1">Ligue 1</option>
                </select>
              </div>

              {/* Odds limits */}
              <div className="flex flex-col space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider text-neutral-400">ODDS DE TESTE (CASA / EMPATE / FORA)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="1.85"
                    required
                    value={oddsHome}
                    onChange={(e) => setOddsHome(e.target.value)}
                    className="bg-neutral-950/60 border border-white/10 rounded-xl px-2 py-2 font-bold font-mono text-center text-xs text-white focus:outline-none focus:border-[#00FF00]"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="3.20"
                    required
                    value={oddsDraw}
                    onChange={(e) => setOddsDraw(e.target.value)}
                    className="bg-neutral-950/60 border border-white/10 rounded-xl px-2 py-2 font-bold font-mono text-center text-xs text-white focus:outline-none focus:border-[#00FF00]"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="4.10"
                    required
                    value={oddsAway}
                    onChange={(e) => setOddsAway(e.target.value)}
                    className="bg-neutral-950/60 border border-white/10 rounded-xl px-2 py-2 font-bold font-mono text-center text-xs text-white focus:outline-none focus:border-[#00FF00]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 pt-2">
                {formError && <div className="text-[10px] text-red-400 mb-2">{formError}</div>}
                {formSuccess && <div className="text-[10px] text-[#00FF00] mb-2">{formSuccess}</div>}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#00FF00] hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-[0_0_12px_rgba(0,255,0,0.3)] hover:shadow-[0_0_18px_rgba(0,255,0,0.55)] cursor-pointer"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Users and placing bets managers */}
        <div className="lg:col-span-4 space-y-6">
          {/* Settle Pending bets slips */}
          <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5 select-none">
              <Layers className="w-4 h-4 text-[#00FF00]" /> Súmula e Resolução de Apostas
            </h3>

            <div className="space-y-3.5 max-h-72 overflow-y-auto divide-y divide-white/5">
              {panelBets.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-500 font-mono">
                  Nenhuma aposta colocada no sistema ainda.
                </div>
              ) : (
                panelBets.map((b) => (
                  <div key={b.id} className="pt-3 text-xs space-y-2 text-left">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-zinc-500">USER: {b.userId.slice(0, 6)}</span>
                      <span className={b.status === "pending" ? "text-amber-400" : b.status === "won" ? "text-emerald-400" : "text-neutral-500"}>
                        {b.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="font-bold text-neutral-200">
                      {b.homeTeam} VS {b.awayTeam}
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-medium text-neutral-400">
                      <span>Placo: R$ {b.amount}</span>
                      <span className="text-[#00FF00] font-bold font-mono">Pago R$ {b.potentialPayout}</span>
                    </div>

                    {b.status === "pending" && (
                      <div className="flex gap-2.5 pt-1.5">
                        <button
                          onClick={() => handleSettleBet(b.id, "won")}
                          className="flex-1 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/15 font-mono text-[9px] font-black cursor-pointer uppercase"
                        >
                          Definir Green ✔️
                        </button>
                        <button
                          onClick={() => handleSettleBet(b.id, "lost")}
                          className="flex-1 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/15 font-mono text-[9px] font-black cursor-pointer uppercase"
                        >
                          Definir Red ×
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* User accounts and balances */}
          <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5 select-none">
              <Users className="w-4 h-4 text-[#00FF00]" /> Usuários Ativos ({panelUsers.length})
            </h3>

            <div className="space-y-3.5 max-h-72 overflow-y-auto divide-y divide-zinc-900">
              {usersLoading ? (
                <Loader size="sm" />
              ) : panelUsers.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-500 font-mono">
                  Zero usuários detectados.
                </div>
              ) : (
                panelUsers.map((u) => (
                  <div key={u.uid} className="pt-3 flex justify-between items-center text-xs text-left">
                    <div className="truncate max-w-[130px]">
                      <span className="font-bold text-neutral-200 block truncate">{u.email}</span>
                      <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase">{u.role}</span>
                    </div>
                    {/* User balance displays */}
                    <div className="text-right shrink-0">
                      <span className="text-[8px] font-mono text-zinc-500 font-black block leading-none">SALDO</span>
                      <span className="text-xs font-black font-mono text-[#00FF00] mt-1.5 block">
                        R$ {u.balance.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
