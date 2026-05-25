import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { User, Shield, CreditCard, Clock, Star, AlertCircle, Sparkles, Receipt, CheckCircle, HelpCircle } from "lucide-react";

export const UserProfileView: React.FC = () => {
  const { user, profile, bets, toggleFavorite, deposit } = useAuth();
  const [activeSegment, setActiveSegment] = useState<"history" | "config">("history");

  if (!user || !profile) {
    return (
      <div className="p-12 rounded-3xl bg-[#0a0a0a] border border-white/10 text-center flex flex-col items-center justify-center max-w-lg mx-auto select-none mt-12">
        <AlertCircle className="w-9 h-9 text-neutral-500 mb-2.5" />
        <h4 className="text-base font-bold text-white">Acesso Restrito</h4>
        <p className="text-xs text-neutral-400 mt-1 max-w-xs leading-normal">
          Por favor, utilize o botão superior de autenticação para se cadastrar ou entrar. Divirta-se!
        </p>
      </div>
    );
  }

  // Segmenting bets
  const activeBets = bets.filter(b => b.status === "pending");
  const finishedBets = bets.filter(b => b.status !== "pending");

  const betLabels = {
    home: "Vitória do Mandante",
    draw: "Empate",
    away: "Vitória do Visitante"
  };

  const statusBadges = {
    pending: (
      <span className="text-[10px] font-bold font-mono text-amber-400 bg-amber-400/10 border border-amber-400/10 px-2 py-0.5 rounded uppercase">
        Pendente
      </span>
    ),
    won: (
      <span className="text-[10px] font-bold font-mono text-[#00FF00] bg-[#00FF00]/10 border border-[#00FF00]/10 px-2 py-0.5 rounded uppercase flex items-center gap-1">
        Ganhou 🎉
      </span>
    ),
    lost: (
      <span className="text-[10px] font-bold font-mono text-neutral-500 bg-zinc-900 border border-white/5 px-2 py-0.5 rounded uppercase">
        Não Bateu
      </span>
    )
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/10 text-left select-none">
        <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <User className="w-5.5 h-5.5 text-[#00FF00]" /> Meu Painel PH Bet
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5 font-sans leading-none">
          Acompanhe suas cotações, gerencie seus saldos e consulte seu histórico de bilhetes.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="relative p-6 rounded-3xl bg-[#0a0a0a] border border-white/10 flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center shadow-xl text-left overflow-hidden">
        {/* Glow corner line */}
        <div className="absolute top-0 left-0 w-32 h-[3px] bg-gradient-to-r from-[#00FF00] via-[#0066FF] to-transparent shadow-[0_0_12px_#00FF00]" />

        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00FF00] to-[#0066FF] text-black font-black text-lg flex items-center justify-center">
            {profile.email.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-1.5 leading-tight">
              {profile.email} 
              <span className={`text-[8.5px] uppercase font-mono px-2 py-0.5 rounded font-black tracking-wide ${profile.role === "admin" ? "bg-purple-600/20 text-purple-400 border border-purple-500/20" : "bg-zinc-800 text-zinc-400"}`}>
                {profile.role}
              </span>
            </h4>
            <p className="text-[10px] font-mono text-neutral-500 mt-1 uppercase font-bold">
              ID: {profile.uid.slice(0, 8)}... • Desde {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Balance Status Card */}
        <div className="flex bg-neutral-950/40 p-4 rounded-2xl border border-white/10 flex-col items-start w-full sm:w-56 shrink-0 relative">
          <span className="text-[8px] font-mono font-bold text-zinc-500 tracking-wider">SALDO TOTAL DISPONÍVEL</span>
          <span className="text-2xl font-black font-mono text-[#00FF00] mt-1 leading-none">
            R$ {profile.balance.toFixed(2)}
          </span>
          <div className="flex gap-2 mt-3.5 w-full">
            <button
              onClick={() => deposit(100.00)}
              className="flex-1 text-[9px] font-mono py-1 rounded-lg bg-[#00FF00]/10 hover:bg-[#00FF00]/20 text-[#00FF00] border border-[#00FF00]/15 font-bold uppercase transition-all active:scale-95 cursor-pointer"
            >
              +R$ 100 💸
            </button>
            <button
              onClick={() => deposit(500.00)}
              className="flex-1 text-[9px] font-mono py-1 rounded-lg bg-[#00FF00]/10 hover:bg-[#00FF00]/20 text-[#00FF00] border border-[#00FF00]/15 font-bold uppercase transition-all active:scale-95 cursor-pointer"
            >
              +R$ 500 🚀
            </button>
          </div>
        </div>
      </div>

      {/* Main interaction Tabs Segmenter */}
      <div className="flex border-b border-white/10 select-none text-xs font-bold">
        <button
          onClick={() => setActiveSegment("history")}
          className={`pb-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
            activeSegment === "history" ? "border-[#00FF00] text-[#00FF00]" : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          Minhas Apostas ({bets.length})
        </button>
        <button
          onClick={() => setActiveSegment("config")}
          className={`pb-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
            activeSegment === "config" ? "border-[#00FF00] text-[#00FF00]" : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          Times Favoritos ({profile.favorites.length})
        </button>
      </div>

      {/* Segment contents */}
      {activeSegment === "history" ? (
        <div className="space-y-4 text-left">
          {bets.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#0a0a0a] border border-white/10 max-w-sm mx-auto select-none">
              <Receipt className="w-8 h-8 text-neutral-600 mb-2 mx-auto" />
              <p className="text-sm font-semibold text-neutral-400">Nenhum Bilhete Registrado</p>
              <p className="text-xs text-neutral-500 mt-1">Sua conta não possui palpites ativos no histórico.</p>
            </div>
          ) : (
            <div className="flex flex-col space-y-3.5">
              {bets.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-lg"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-mono font-black text-neutral-500 uppercase tracking-widest bg-zinc-900 border border-white/10 px-2 py-0.5 rounded">
                        ID: {b.id}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">
                        {new Date(b.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {/* teams info */}
                    <h5 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                      {b.homeTeam} <span className="text-zinc-500 font-normal text-xs">VS</span> {b.awayTeam}
                    </h5>
                    {/* prediction details */}
                    <div className="flex items-center space-x-2 text-[11px] font-semibold text-neutral-300">
                      <span>Prognóstico: <strong className="text-neutral-100">{betLabels[b.betType]}</strong></span>
                      <span className="text-neutral-500">•</span>
                      <span>Odds: <strong className="text-[#00FF00]">x{b.odds.toFixed(2)}</strong></span>
                    </div>
                  </div>

                  {/* Pricing stats and settles details */}
                  <div className="flex sm:flex-col items-end gap-3 sm:gap-1.5 text-right w-full sm:w-auto pb-1 sm:pb-0 justify-between sm:justify-center border-t sm:border-t-0 border-white/15 pt-2 sm:pt-0">
                    <div className="flex flex-col text-left sm:text-right">
                      <span className="text-[8.5px] font-mono text-zinc-500 uppercase font-black leading-none">VALOR / RETORNO</span>
                      <span className="text-xs font-bold text-neutral-200 mt-1">
                        R$ {b.amount.toFixed(2)} → <strong className="text-[#00FF00] font-mono text-xs font-black">R$ {b.potentialPayout.toFixed(2)}</strong>
                      </span>
                    </div>

                    {statusBadges[b.status]}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* FAVORITES MANAGEMENT LIST */
        <div className="space-y-4 text-left">
          {profile.favorites.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#0a0a0a] border border-white/10 max-w-sm mx-auto select-none">
              <Star className="w-8 h-8 text-neutral-600 mb-2 mx-auto" />
              <p className="text-sm font-semibold text-neutral-400">Nenhum Clube Favoritado</p>
              <p className="text-xs text-neutral-500 mt-1">Favoreça clubes no feed principal para acesso rápido!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {profile.favorites.map((fav) => (
                <div
                  key={fav}
                  className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/10 flex justify-between items-center shadow"
                >
                  <span className="text-xs font-bold text-neutral-200">{fav}</span>
                  <button
                    onClick={() => toggleFavorite(fav)}
                    className="p-1 text-[10px] font-black font-mono text-rose-400 hover:text-rose-300 cursor-pointer"
                    title="Remover"
                  >
                    Excluir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
