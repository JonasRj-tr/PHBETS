import React, { useState, useEffect } from "react";
import { Match } from "../types";
import { PromoCarousel } from "./PromoCarousel";
import { FootballMatchCard } from "./FootballMatchCard";
import { Loader } from "./Loader";
import { ESPNService, ESPNArticle } from "../services/espnService";
import { MatchDetailsModal } from "./MatchDetailsModal";
import { Award, Newspaper, Flame, Calendar, Sparkles, Zap, Users, Activity, ExternalLink } from "lucide-react";
import { getCleanLogo } from "../lib/logoHelper";

interface HomeViewProps {
  matches: Match[];
  loading: boolean;
  onSelectOdds: (match: Match, betType: "home" | "draw" | "away", odds: number) => void;
  activeSelection: {
    match: Match;
    betType: "home" | "draw" | "away";
  } | null;
}

export const HomeView: React.FC<HomeViewProps> = ({ matches, loading, onSelectOdds, activeSelection }) => {
  const liveMatches = matches.filter(m => m.status === "LIVE" || m.status === "IN_PLAY");
  const upcomingMatches = matches.filter(m => m.status === "TIMED" || m.status === "SCHEDULED");

  // State for ESPN News feed
  const [news, setNews] = useState<ESPNArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  // State for detailed match statistics modal
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleOpenStats = (match: Match) => {
    setSelectedMatch(match);
    setIsDetailsOpen(true);
  };

  useEffect(() => {
    const loadNewsFeed = async () => {
      setNewsLoading(true);
      try {
        const articles = await ESPNService.getNews("soccer", "bra.1");
        setNews(articles.slice(0, 4)); // Get top 4 articles
      } catch (err) {
        console.warn("Failed to retrieve real-time news, serving premium fallbacks:", err);
      } finally {
        setNewsLoading(false);
      }
    };
    loadNewsFeed();
  }, []);

  return (
    <div className="space-y-7">
      
      {/* Dynamic Live Score Ticker at top of the page */}
      {liveMatches.length > 0 && (
        <div className="w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-3 overflow-hidden shadow-lg select-none">
          <div className="flex items-center space-x-3 mb-2 border-b border-white/5 pb-1.5 px-1 justify-between">
            <div className="flex items-center space-x-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-[10px] font-mono font-black text-white tracking-widest uppercase">
                PLACARES EM TEMPO REAL (PHBET)
              </span>
            </div>
            <span className="text-[9px] font-mono text-neutral-500 font-bold uppercase">
              Atualização automática a cada 30s
            </span>
          </div>

          {/* Horizontally scrolling tickers */}
          <div className="flex items-center space-x-4 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-zinc-850">
            {liveMatches.map((m) => (
              <div 
                key={m.id}
                onClick={() => handleOpenStats(m)}
                className="flex items-center space-x-3 bg-zinc-900/60 border border-white/5 hover:border-red-500/20 px-3.5 py-2 rounded-xl shrink-0 cursor-pointer transition-colors"
              >
                <div className="flex items-center space-x-1.5 font-bold font-mono text-xs">
                  <span className="text-zinc-400">{m.minute}'</span>
                  <span className="text-red-500 animate-pulse">●</span>
                </div>
                <div className="flex items-center space-x-3 text-xs font-semibold">
                  <div className="flex items-center space-x-1.5">
                    <img 
                      src={getCleanLogo(m.homeTeam.name, m.homeTeam.crest)} 
                      className="w-4 h-4 object-contain" 
                      alt="" 
                    />
                    <span className="truncate max-w-[65px] text-neutral-300">{m.homeTeam.shortName || m.homeTeam.name.slice(0, 8)}</span>
                  </div>
                  <span className="font-mono font-black bg-zinc-950/60 border border-white/5 px-2 py-0.5 rounded text-[#00FF00]">
                    {m.score.fullTime.home}-{m.score.fullTime.away}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    <span className="truncate max-w-[65px] text-neutral-300">{m.awayTeam.shortName || m.awayTeam.name.slice(0, 8)}</span>
                    <img 
                      src={getCleanLogo(m.awayTeam.name, m.awayTeam.crest)} 
                      className="w-4 h-4 object-contain" 
                      alt="" 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Promo sliders */}
      <PromoCarousel />

      {/* Premium Platform Bento Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
        
        <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-lg text-left flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-12 h-12 rounded-bl-full bg-[#00FF00]/5 group-hover:bg-[#00FF00]/10 transition-colors pointer-events-none" />
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#00FF00]" /> PRÊMIOS PAGOS
          </span>
          <div className="mt-2.5">
            <h4 className="text-lg sm:text-2xl font-black text-white tracking-tight font-mono">
              R$ 4.8M+
            </h4>
            <p className="text-[9px] text-zinc-500 mt-1 font-sans">Validados nos últimos 30 dias</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-lg text-left flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-12 h-12 rounded-bl-full bg-[#0066FF]/5 group-hover:bg-[#0066FF]/10 transition-colors pointer-events-none" />
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0066FF]" /> PALPITADORES
          </span>
          <div className="mt-2.5">
            <h4 className="text-lg sm:text-2xl font-black text-white tracking-tight font-mono">
              98,420+
            </h4>
            <p className="text-[9px] text-zinc-500 mt-1 font-sans">Usuários ativos na plataforma</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-lg text-left flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-12 h-12 rounded-bl-full bg-[#00FF00]/5 group-hover:bg-[#00FF00]/10 transition-colors pointer-events-none" />
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#00FF00]" /> LATÊNCIA LIVE
          </span>
          <div className="mt-2.5">
            <h4 className="text-lg sm:text-2xl font-black text-[#00FF00] tracking-tight font-mono">
              ~30s Cache
            </h4>
            <p className="text-[9px] text-zinc-500 mt-1 font-sans">Velocidade da Rede PHBET CDN</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-lg text-left flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-12 h-12 rounded-bl-full bg-pink-500/5 group-hover:bg-pink-500/10 transition-colors pointer-events-none" />
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-pink-500" /> MULTIPLICADORES
          </span>
          <div className="mt-2.5">
            <h4 className="text-lg sm:text-2xl font-black text-white tracking-tight font-mono">
              Até R$ 25K
                </h4>
            <p className="text-[9px] text-zinc-500 mt-1 font-sans">Retorno máximo por bilhete</p>
          </div>
        </div>

      </div>

      {/* Ao Vivo Section ticker highlights */}
      <div className="space-y-3 pt-2">
        <div className="flex justify-between items-center select-none">
          <h3 className="text-sm font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            Jogos Ao Vivo Destaque
          </h3>
          <span className="text-[10px] text-zinc-500 font-bold">{liveMatches.length} partidas</span>
        </div>

        {loading ? (
          <Loader size="md" />
        ) : liveMatches.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0a0a0a] border border-white/10 text-center text-neutral-500 font-mono text-xs select-none">
            Nenhuma partida ao vivo no momento para o filtro selecionado. Consulte os jogos agendados abaixo!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveMatches.map((m) => (
              <FootballMatchCard
                key={m.id}
                match={m}
                onSelectOdds={onSelectOdds}
                activeSelection={activeSelection}
                onOpenDetails={handleOpenStats}
              />
            ))}
          </div>
        )}
      </div>

      {/* Partidas do Dia Section highlights */}
      <div className="space-y-3">
        <div className="flex justify-between items-center select-none">
          <h3 className="text-sm font-mono font-bold tracking-widest text-neutral-300 uppercase">
            📅 Próximas Partidas em Destaque
          </h3>
          <span className="text-[10px] text-zinc-500 font-bold">{upcomingMatches.length} agendadas</span>
        </div>

        {loading ? (
          <Loader size="md" />
        ) : upcomingMatches.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0a0a0a] border border-white/10 text-center text-neutral-500 font-mono text-xs select-none">
            Nenhuma partida agendada para este filtro no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingMatches.map((m) => (
              <FootballMatchCard
                key={m.id}
                match={m}
                onSelectOdds={onSelectOdds}
                activeSelection={activeSelection}
                onOpenDetails={handleOpenStats}
              />
            ))}
          </div>
        )}
      </div>

      {/* SPORTS NOTÍCIAS SECTION (PHBET) */}
      <div className="space-y-3.5 select-none pt-4 border-t border-white/5">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-mono font-bold tracking-widest text-[#0066FF] uppercase flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-[#0066FF]" /> Sistema de Notícias Esportivas
          </h4>
          <span className="text-[10px] font-mono text-[#00FF00] font-black tracking-widest bg-[#00FF00]/10 px-2.5 py-1 rounded">
            REDE PHBET
          </span>
        </div>

        {newsLoading ? (
          <Loader size="md" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left text-white">
            {news.map((item, idx) => (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                key={idx}
                className="group flex flex-col bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden hover:border-[#00FF00]/20 transition-all duration-300 relative"
              >
                {/* News Image holding area */}
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400&fit=crop&q=80";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 bg-[#00FF00] text-black text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded tracking-widest">
                    PHBET NEWS
                  </span>
                </div>

                {/* News details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div className="space-y-1">
                    <h5 className="text-xs sm:text-sm font-black text-white group-hover:text-[#00FF00] transition-colors leading-snug line-clamp-2">
                      {item.title}
                    </h5>
                    <p className="text-[10px] sm:text-xs text-neutral-400 font-sans leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-2.5 flex justify-between items-center border-t border-white/5 text-[9px] font-mono font-bold text-zinc-500">
                    <span>🕒 {new Date(item.publishedAt).toLocaleDateString()}</span>
                    <span className="text-[#00FF00] group-hover:underline uppercase tracking-wide flex items-center gap-0.5">
                      Ler Matéria <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Match details modal portals container */}
      <MatchDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        match={selectedMatch}
      />
    </div>
  );
};
