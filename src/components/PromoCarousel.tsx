import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, TrendingUp, Sparkles, Award, Zap, Play, CheckCircle } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

interface Banner {
  id: number;
  title: string;
  subTitle: string;
  badge: string;
  badgeColor: string;
  cta: string;
  bgImage: string;
  overlayGradient: string;
  teamA: { name: string; label: string };
  teamB: { name: string; label: string };
  odds: { home: string; draw: string; away: string };
  accentColor: string;
}

export const PromoCarousel: React.FC = () => {
  const [current, setCurrent] = useState(0);

  const banners: Banner[] = [
    {
      id: 1,
      title: "O Maior Clássico do Brasil 🏆",
      subTitle: "Flamengo e Palmeiras travam uma das rivalidades mais eletrizantes do futebol nacional. Cobertura ao vivo com estatísticas dinâmicas e odds impulsionadas de 1.95x a 3.40x!",
      badge: "BRASILEIRÃO SÉRIE A",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      cta: "Apostar no Clássico",
      bgImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&fit=crop&q=80",
      overlayGradient: "from-black/95 via-black/80 to-[#ff0000]/10",
      teamA: { name: "Flamengo", label: "Carioca" },
      teamB: { name: "Palmeiras", label: "Paulista" },
      odds: { home: "2.10", draw: "3.20", away: "2.90" },
      accentColor: "#FF0000"
    },
    {
      id: 2,
      title: "El Clásico Espanhol de Gigantes 🇪🇸",
      subTitle: "Real Madrid e Barcelona se enfrentam na disputa crucial pelo título da La Liga. Sinta a pulsação do Bernabéu com multiplicadores exclusivos ativados para lances de escanteio!",
      badge: "LA LIGA SANTANDER",
      badgeColor: "bg-[#0066FF]/10 text-sky-400 border-[#0066FF]/25",
      cta: "Conferir Cotações",
      bgImage: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1200&fit=crop&q=80",
      overlayGradient: "from-black/95 via-black/85 to-[#0066FF]/20",
      teamA: { name: "Real Madrid", label: "Merengues" },
      teamB: { name: "Barcelona", label: "Culés" },
      odds: { home: "1.95", draw: "3.50", away: "3.10" },
      accentColor: "#00FF00"
    },
    {
      id: 3,
      title: "Duelo Pelo Topo da Premier League 🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      subTitle: "Arsenal e Manchester City prometem noventa minutos de puro poder tático e lances imprevisíveis. Nossos robozinhos identificaram tendências de over 2.5 gols nesta rodada!",
      badge: "PREMIER LEAGUE ENG",
      badgeColor: "bg-[#00FF00]/10 text-[#00FF00] border-[#00FF00]/20",
      cta: "Análise Avançada",
      bgImage: "https://images.unsplash.com/photo-1540747737956-378724044282?w=1200&fit=crop&q=80",
      overlayGradient: "from-black/95 via-black/80 to-[#0066FF]/10",
      teamA: { name: "Arsenal", label: "Gunners" },
      teamB: { name: "Manchester City", label: "Citizens" },
      odds: { home: "2.65", draw: "3.40", away: "2.25" },
      accentColor: "#0066FF"
    },
    {
      id: 4,
      title: "Astros da MLS na Flórida 🇺🇸",
      subTitle: "Inter Miami recebe o estrelado LA Galaxy no Chase Stadium. O bônus de depósito adiciona até 100% mais diversão instantânea para seus palpites em tempo real!",
      badge: "ESTADOS UNIDOS MLS",
      badgeColor: "bg-pink-500/10 text-pink-400 border-pink-500/25",
      cta: "Palpitar Agora",
      bgImage: "https://images.unsplash.com/photo-1577223625856-745524fb08bf?w=1200&fit=crop&q=80",
      overlayGradient: "from-black/95 via-black/80 to-pink-500/10",
      teamA: { name: "Inter Miami", label: "The Herons" },
      teamB: { name: "LA Galaxy", label: "Galácticos" },
      odds: { home: "1.80", draw: "3.80", away: "3.50" },
      accentColor: "#ff007f"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 7500); // 7.5 seconds for pleasant reading time
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % banners.length);
  const prev = () => setCurrent((prev) => (prev - 1 + banners.length) % banners.length);

  const activeBanner = banners[current];

  return (
    <div className="relative overflow-hidden w-full h-[320px] sm:h-[350px] rounded-3xl border border-white/10 bg-neutral-950 shadow-[0_20px_50px_rgba(0,0,0,0.8)] select-none">
      
      {/* Background Image holding area */}
      <div className="absolute inset-0 z-0">
        <img
          src={activeBanner.bgImage}
          alt="Sports Stadium Backdrop"
          className="w-full h-full object-cover opacity-35 object-center mix-blend-luminosity scale-105"
        />
        {/* Shadow Overlay Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-r ${activeBanner.overlayGradient}`} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="absolute inset-0 z-10 p-6 sm:p-8 flex flex-col justify-between"
        >
          {/* Neon side highlight indicator */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-[4px] shadow-[0_0_20px_rgba(0,255,0,0.5)]" 
            style={{ backgroundColor: activeBanner.accentColor }}
          />

          {/* Banner Layout Content Grid */}
          <div className="grid grid-cols-12 gap-5 h-full items-center">
            
            {/* Left Column: Descriptive info */}
            <div className="col-span-12 lg:col-span-7 flex flex-col space-y-3 justify-center text-left">
              <div className="flex items-center space-x-2.5">
                <span className={`text-[10px] tracking-widest font-mono font-black uppercase px-2.5 py-1 rounded-full border shadow-sm ${activeBanner.badgeColor}`}>
                  {activeBanner.badge}
                </span>
                <span className="flex items-center gap-1.5 text-[#00FF00] font-mono text-[10px] uppercase font-black tracking-widest bg-[#00FF00]/10 px-2.5 py-1 rounded-full">
                  <Zap className="w-3.5 h-3.5 fill-[#00FF00]" /> SUPER ODDS
                </span>
              </div>

              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tighter leading-tight drop-shadow-md">
                {activeBanner.title}
              </h2>
              
              <p className="text-xs sm:text-sm text-neutral-300 font-sans leading-relaxed max-w-xl line-clamp-3">
                {activeBanner.subTitle}
              </p>

              {/* Mini Quick Bet Slip simulator for robust feel */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <div className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider mr-1">Odds Médias:</div>
                <div className="flex gap-1.5">
                  <span className="bg-zinc-900/90 border border-white/5 px-2.5 py-1 rounded text-[11px] font-mono text-white flex items-center gap-1">
                    <span className="text-zinc-500">1:</span> <span className="font-bold text-[#00FF00]">{activeBanner.odds.home}</span>
                  </span>
                  <span className="bg-zinc-900/90 border border-white/5 px-2.5 py-1 rounded text-[11px] font-mono text-white flex items-center gap-1">
                    <span className="text-zinc-500">X:</span> <span className="font-bold text-[#00FF00]">{activeBanner.odds.draw}</span>
                  </span>
                  <span className="bg-zinc-900/90 border border-white/5 px-2.5 py-1 rounded text-[11px] font-mono text-white flex items-center gap-1">
                    <span className="text-zinc-500">2:</span> <span className="font-bold text-[#00FF00]">{activeBanner.odds.away}</span>
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button className="px-6 py-2.5 sm:px-8 bg-gradient-to-r from-[#00FF00] to-emerald-400 hover:brightness-110 text-neutral-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,0,0.3)] hover:shadow-[0_0_25px_rgba(0,255,0,0.5)] transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center gap-1.5">
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>{activeBanner.cta}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Visual club crest pair with glowing stadium ring (Large devices) */}
            <div className="hidden lg:col-span-5 h-full lg:flex items-center justify-center relative">
              {/* Spinning glass ring decoration behind */}
              <div className="absolute w-56 h-56 rounded-full bg-gradient-to-tr from-[#00FF00]/5 via-zinc-800/2 to-[#0066FF]/10 border border-white/5 animate-[spin_40s_linear_infinite]" />
              
              <div className="flex items-center space-x-6 relative z-10 p-5 rounded-2xl bg-[#0a0a0a]/75 border border-white/10 backdrop-blur-md shadow-[0_15px_30px_rgba(0,0,0,0.5)]">
                
                {/* Home Club */}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="w-20 h-20 p-2.5 bg-zinc-950/80 border border-white/5 rounded-2xl flex items-center justify-center hover:border-emerald-500/20 transition-all shadow-inner">
                    <img 
                      src={getCleanLogo(activeBanner.teamA.name)} 
                      alt={activeBanner.teamA.name} 
                      className="w-14 h-14 object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-white">{activeBanner.teamA.name}</span>
                    <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest">{activeBanner.teamA.label}</span>
                  </div>
                </div>

                {/* Glowing VS Separator */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-900 to-black border border-white/10 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,0,0.15)]">
                    <span className="text-xs font-black italic text-[#00FF00] tracking-wider leading-none">VS</span>
                  </div>
                  <span className="text-[7px] font-bold font-mono text-zinc-500 uppercase tracking-widest mt-1">LANCE</span>
                </div>

                {/* Away Club */}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="w-20 h-20 p-2.5 bg-zinc-950/80 border border-white/5 rounded-2xl flex items-center justify-center hover:border-[#0066FF]/20 transition-all shadow-inner">
                    <img 
                      src={getCleanLogo(activeBanner.teamB.name)} 
                      alt={activeBanner.teamB.name} 
                      className="w-14 h-14 object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-white">{activeBanner.teamB.name}</span>
                    <span className="text-[9px] font-mono font-bold text-[#0066FF] uppercase tracking-widest">{activeBanner.teamB.label}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </motion.div>
      </AnimatePresence>

      {/* Manual Navigation Controllers */}
      <button 
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-2xl bg-black/75 hover:bg-neutral-900 hover:border-[#00FF00]/30 text-white/60 hover:text-[#00FF00] border border-white/15 transition-all z-20 cursor-pointer active:scale-90"
        title="Anterior"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
      <button 
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-2xl bg-black/75 hover:bg-neutral-900 hover:border-[#00FF00]/30 text-white/60 hover:text-[#00FF00] border border-white/15 transition-all z-20 cursor-pointer active:scale-90"
        title="Próximo"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      {/* Aesthetic Bullet Counters indicator progress */}
      <div className="absolute bottom-5 right-8 flex space-x-2.5 z-25 bg-black/50 border border-white/5 backdrop-blur-md px-3 py-1.5 rounded-full">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              i === current 
                ? "bg-[#00FF00] w-6 shadow-[0_0_8px_#00FF00]" 
                : "bg-neutral-600 hover:bg-white/40 w-1.5"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
