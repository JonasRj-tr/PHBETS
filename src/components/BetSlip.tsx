import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FirebaseService } from "../services/firebaseService";
import { Match } from "../types";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, AlertTriangle, CheckCircle, HelpCircle } from "lucide-react";

interface BetSlipProps {
  activeSelection: {
    match: Match;
    betType: "home" | "draw" | "away";
    odds: number;
  } | null;
  clearSelection: () => void;
}

export const BetSlip: React.FC<BetSlipProps> = ({ activeSelection, clearSelection }) => {
  const { user, profile, addNotification } = useAuth();
  const [betAmount, setBetAmount] = useState<number>(50);
  const [placing, setPlacing] = useState(false);
  const [placedSuccess, setPlacedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!activeSelection) {
    return (
      <div className="bg-[#0a0a0a] border border-white/10 p-5 rounded-2xl flex flex-col justify-center items-center h-48 shadow-xl text-center">
        <div className="w-10 h-10 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center mb-3">
          <HelpCircle className="w-5 h-5 text-gray-500" />
        </div>
        <p className="text-sm font-semibold text-neutral-400">Cupom de Aposta Vazio</p>
        <p className="text-xs text-neutral-500 max-w-[180px] mt-1">Clique em uma das cotações nas partidas para montar seu bilhete!</p>
      </div>
    );
  }

  const { match, betType, odds } = activeSelection;

  // Outcome label mapping
  const outcomeLabel = {
    home: `Consolidar: Vitória do ${match.homeTeam.name}`,
    draw: "Consolidar: Empate",
    away: `Consolidar: Vitória do ${match.awayTeam.name}`
  };

  const potentialPayout = Number((betAmount * odds).toFixed(2));
  const userBalance = profile?.balance || 0;

  const handleQuickAdd = (value: number) => {
    setBetAmount(prev => prev + value);
  };

  const handleBetAll = () => {
    if (userBalance > 0) {
      setBetAmount(userBalance);
    }
  };

  const handleSubmitBet = async () => {
    setErrorMessage(null);
    if (!user) {
      setErrorMessage("Por favor, faça login ou cadastre-se para colocar sua aposta!");
      return;
    }

    if (betAmount <= 0) {
      setErrorMessage("Por favor, digite um valor válido.");
      return;
    }

    if (betAmount > userBalance) {
      setErrorMessage("Saldo insuficiente no momento. Faça um depósito rápido em sua conta!");
      return;
    }

    setPlacing(true);
    try {
      await FirebaseService.placeBet({
        matchId: match.id,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        betType,
        amount: betAmount,
        odds,
        potentialPayout,
        status: "pending",
        scoreAtPlacing: match.score.fullTime.home !== null ? `${match.score.fullTime.home}-${match.score.fullTime.away}` : "0-0"
      });

      // Show temporary screen success
      setPlacedSuccess(true);
      addNotification(
        "Aposta Realizada com Sucesso!",
        `Você colocou R$ ${betAmount.toFixed(2)} com odds de ${odds} em ${match.homeTeam.name} vs ${match.awayTeam.name}!`,
        "info"
      );

      setTimeout(() => {
        setPlacedSuccess(false);
        clearSelection();
      }, 3000);
    } catch (err: any) {
      setErrorMessage("Houve um problema ao processar. Tente novamente.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col space-y-4 shadow-xl text-left relative overflow-hidden">
      {/* Glow frame indicators */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#00FF00] via-[#0066FF] to-transparent shadow-[0_0_12px_#00FF00]" />

      <AnimatePresence mode="wait">
        {placedSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-[#00FF00] mb-3"
            >
              <CheckCircle className="w-12 h-12 shadow-[0_0_12px_#00FF00] rounded-full" />
            </motion.div>
            <h4 className="text-base font-bold text-white">Bilhete Processado!</h4>
            <p className="text-xs text-neutral-400 mt-1 px-4 leading-normal">
              Aproveite os jogos! Seu prognóstico foi registrado com sucesso em nosso banco de dados.
            </p>
          </motion.div>
        ) : (
          <motion.div key="slipForm" className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-xs font-mono font-bold tracking-wider text-[#00FF00]">SEU PROGNÓSTICO</span>
              <button
                onClick={clearSelection}
                className="p-1 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                title="Limpar seleção"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Selection match tagger */}
            <div className="p-3 bg-neutral-900/60 rounded-xl border border-white/5 flex flex-col space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-neutral-400 font-mono">
                <span>{match.competition.name}</span>
                {match.status === "LIVE" && <span className="text-red-400 flex items-center gap-1">● AO VIVO</span>}
              </div>
              <div className="text-xs font-bold text-white leading-tight">
                {match.homeTeam.name} <span className="text-zinc-500">vs</span> {match.awayTeam.name}
              </div>
              <div className="text-[11px] text-[#00FF00] font-semibold bg-[#00FF00]/10 border border-[#00FF00]/10 px-2 py-1 rounded inline-block">
                {outcomeLabel[betType]}
              </div>
            </div>

            {/* Odd rate card */}
            <div className="flex justify-between items-center p-2.5 bg-zinc-950/40 rounded-xl border border-white/5 font-mono">
              <span className="text-xs text-neutral-400">Cotação Atual:</span>
              <span className="text-sm font-black text-[#00FF00]">x{odds.toFixed(2)}</span>
            </div>

            {/* Bet Slip Amount Input */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-neutral-400">VALOR DA APOSTA (R$)</label>
              <div className="relative">
                <input
                  type="number"
                  value={betAmount || ""}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  min="5"
                  className="w-full bg-neutral-950/60 border border-white/10 rounded-xl px-3.5 py-2.5 font-bold font-mono text-white text-sm focus:outline-none focus:border-[#00FF00] focus:ring-1 focus:ring-[#00FF00] text-center"
                />
              </div>

              {/* Instant modifiers */}
              <div className="grid grid-cols-4 gap-1.5 text-[10px] font-mono font-bold pt-1">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(10)}
                  className="bg-zinc-900 hover:bg-neutral-800 text-neutral-300 py-1.5 rounded-lg border border-white/5 transition-all active:scale-95 cursor-pointer"
                >
                  +10
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(50)}
                  className="bg-zinc-900 hover:bg-neutral-800 text-neutral-300 py-1.5 rounded-lg border border-white/5 transition-all active:scale-95 cursor-pointer"
                >
                  +50
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(100)}
                  className="bg-zinc-900 hover:bg-neutral-800 text-neutral-300 py-1.5 rounded-lg border border-white/5 transition-all active:scale-95 cursor-pointer"
                >
                  +100
                </button>
                <button
                  type="button"
                  onClick={handleBetAll}
                  className="bg-[#00FF00]/10 hover:bg-[#00FF00]/20 text-[#00FF00] py-1.5 rounded-lg border border-[#00FF00]/10 transition-all active:scale-95 cursor-pointer font-bold"
                >
                  ALL IN
                </button>
              </div>
            </div>

            {/* Potential reward dashboard */}
            <div className="p-3 bg-zinc-950/60 rounded-xl border border-white/5 divide-y divide-white/5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 font-medium">Disponível:</span>
                <span className="font-extrabold text-[#00FF00] font-mono">
                  R$ {user ? userBalance.toFixed(2) : "0,00"}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs text-white font-bold">Retorno Est.:</span>
                <span className="text-sm font-black text-[#00FF00] font-mono">
                  R$ {potentialPayout.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Errors display */}
            {errorMessage && (
              <div className="flex gap-1.5 p-2.5 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-[10px] leading-relaxed">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Final placement trigger */}
            <button
              onClick={handleSubmitBet}
              disabled={placing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00FF00] to-[#0066FF] text-black font-black tracking-wider text-xs sm:text-sm uppercase transition-all shadow-[0_0_15px_rgba(0,255,0,0.3)] active:scale-95 hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {placing ? "Registrando aposta..." : "Confirmar Prognóstico"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
