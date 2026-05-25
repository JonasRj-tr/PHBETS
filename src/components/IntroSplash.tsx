import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Trophy, ShieldCheck, Cpu, Volume2, VolumeX, Flame } from "lucide-react";

interface IntroSplashProps {
  onComplete: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [stepText, setStepText] = useState("INICIALIZANDO PLATAFORMA...");
  const [synth, setSynth] = useState<AudioContext | null>(null);

  const steps = [
    { limit: 15, text: "CONECTANDO AO PROXY DE COTAS EM TEMPO REAL..." },
    { limit: 35, text: "ESTABILIZANDO REDE DE DADOS PHBET..." },
    { limit: 55, text: "INJETANDO INTELIGÊNCIA ESTATÍSTICA DE JOGOS..." },
    { limit: 75, text: "SINCRONIZANDO TABELAS E ARTILHARIA DE HOJE..." },
    { limit: 92, text: "CONFIGURANDO INTERFACE DE ALTO IMPACTO..." },
    { limit: 100, text: "BEM-VINDO À PHBET PREMIUM! APROVEITE!" },
  ];

  // Synthesizer beep for atmospheric feel when progress moves
  const playCyberBeep = (freq: number, dur: number) => {
    if (!soundEnabled) return;
    try {
      const ctx = synth || new (window.AudioContext || (window as any).webkitAudioContext)();
      if (!synth) setSynth(ctx);
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {
      console.warn("Audio Context blocked by browser auto-play policies:", e);
    }
  };

  useEffect(() => {
    // Total duration is exactly 6 seconds (6000ms)
    // Run an interval every 30ms so it ticks beautifully up to 100%
    const totalDuration = 5800; // Leave 200ms space for entrance/exit buffers
    const intervalTime = 30; 
    const stepIncrement = 100 / (totalDuration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const nextVal = Math.min(prev + stepIncrement, 100);
        
        // Find correct text step description
        const currentStep = steps.find(s => nextVal <= s.limit);
        if (currentStep) {
          setStepText(currentStep.text);
        }

        // Play futuristic click sound periodically (every 10%)
        if (Math.floor(nextVal) % 15 === 0 && Math.floor(nextVal) > 0) {
          playCyberBeep(650, 0.08);
        }

        if (nextVal >= 100) {
          clearInterval(timer);
          playCyberBeep(880, 0.25); // high final pitch
          setTimeout(() => {
            onComplete();
          }, 400);
        }
        return nextVal;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [soundEnabled, synth]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#020202] flex flex-col items-center justify-center select-none">
      
      {/* Heavy Cyberpunk grid overlay backdrop */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30 bg-[linear-gradient(to_right,#00ff0005_1px,transparent_1px),linear-gradient(to_bottom,#00ff0005_1px,transparent_1px)] bg-[size:24px_24px]" 
      />

      {/* Extreme Neon Ambient circles pulsing in background */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-[#00FF00]/5 blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-[#0066FF]/5 blur-[140px] animate-pulse" />

      {/* Cyberpunk diagonal line accents */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00FF00]/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0066FF]/30 to-transparent" />

      {/* Audio Controller absolute indicator */}
      <div className="absolute top-8 right-8 z-30">
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-3 rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-[#00FF00]/40 text-white/50 hover:text-[#00FF00] transition-all flex items-center gap-2 cursor-pointer active:scale-95 text-xs font-mono font-bold"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#00FF00] animate-bounce" />
              <span>EFEITOS ATIVOS</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-zinc-500" />
              <span>ATIVAR SOM</span>
            </>
          )}
        </button>
      </div>

      {/* Core cinematic panel container */}
      <motion.div
        initial={{ opacity: 0, y: 15, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative max-w-lg w-full px-6 flex flex-col items-center text-center space-y-7"
      >
        {/* Futuristic glowing badge */}
        <div className="flex items-center space-x-2 bg-[#00FF00]/10 border border-[#00FF00]/25 px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(0,255,0,0.1)] animate-pulse">
          <Zap className="w-3.5 h-3.5 text-[#00FF00] fill-[#00FF00]" />
          <span className="text-[10px] uppercase font-mono tracking-widest text-[#00FF00] font-black">
            CASA DE APOSTAS PROFISSIONAL
          </span>
        </div>

        {/* PHBET Logo reveal animation */}
        <div className="relative">
          <div className="absolute -inset-1 blur-2xl rounded-lg bg-gradient-to-r from-[#00FF00] to-[#0066FF] opacity-35 animate-[pulse_3s_ease-in-out_infinite]" />
          
          <h1 className="relative text-6xl sm:text-7xl font-sans font-black tracking-tight text-white leading-none drop-shadow-md italic uppercase">
            PH<span className="text-[#00FF00]">BET</span>
          </h1>
        </div>

        {/* Sub-brand credentials */}
        <p className="text-zinc-400 font-mono text-xs sm:text-sm tracking-widest uppercase font-black">
          VERA PREMIUM SPORTBOOK • 2026 EDITION
        </p>

        {/* Status Step text with typing indicator look */}
        <div className="h-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepText}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="text-[10px] sm:text-[11px] font-mono font-black text-[#00FF00] uppercase tracking-widest bg-zinc-950/70 py-1.5 px-4 rounded-xl border border-white/5 shadow-inner"
            >
              {stepText}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Glowing Progress bar container */}
        <div className="w-full space-y-2">
          <div className="w-full h-2.5 rounded-full bg-zinc-900 overflow-hidden p-[2px] border border-white/10 relative shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
            <motion.div 
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-[#00FF00] to-sky-400 shadow-[0_0_12px_#00FF00]"
              style={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 px-1 font-bold">
            <span>MODULAÇÃO DE DESTAQUES</span>
            <span className="text-[#00FF00] font-black tracking-wide">{Math.floor(progress)}%</span>
          </div>
        </div>

        {/* Interactive Features Carousel specs inside the Loading */}
        <div className="w-full grid grid-cols-3 gap-3 pt-4 border-t border-white/5">
          <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl flex flex-col items-center">
            <Trophy className="w-5 h-5 text-amber-500 mb-1" />
            <span className="text-[8px] font-bold font-mono text-zinc-500 uppercase">JOGOS REAIS</span>
          </div>
          <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl flex flex-col items-center animate-[pulse_2s_infinite]">
            <Flame className="w-5 h-5 text-red-500 mb-1" />
            <span className="text-[8px] font-bold font-mono text-zinc-500 uppercase">SUPER ODDS</span>
          </div>
          <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl flex flex-col items-center">
            <ShieldCheck className="w-5 h-5 text-emerald-500 mb-1" />
            <span className="text-[8px] font-bold font-mono text-zinc-500 uppercase">100% SEGURO</span>
          </div>
        </div>

      </motion.div>

      {/* Manual Instant Skip controller for comfortable UI navigation */}
      <div className="absolute bottom-8 text-center">
        <button
          onClick={onComplete}
          className="px-6 py-2.5 bg-zinc-950/80 hover:bg-neutral-900 border border-white/10 hover:border-[#00FF00]/30 text-zinc-400 hover:text-white text-[10px] font-mono font-black tracking-widest uppercase rounded-xl transition-all cursor-pointer active:scale-95"
        >
          Pular Introdução »
        </button>
      </div>

    </div>
  );
};
