import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  Search, Star, Shield, HelpCircle, 
  Flame, Calendar, RefreshCw, Activity, 
  ChevronDown, ChevronRight, Play, Gamepad2
} from "lucide-react";

interface SidebarProps {
  selectedLeague: string;
  setSelectedLeague: (league: string) => void;
  favorites: string[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterLiveOn: boolean;
  setFilterLiveOn: (on: boolean) => void;
}

interface LeagueShort {
  id: string;
  name: string;
  logo: string;
}

interface SportGroup {
  name: string;
  icon: string;
  leagues: LeagueShort[];
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  selectedLeague, 
  setSelectedLeague, 
  favorites,
  searchTerm,
  setSearchTerm,
  filterLiveOn,
  setFilterLiveOn
}) => {
  const { toggleFavorite } = useAuth();
  
  // Track open states for sport category expandables
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    Futebol: true,
    Basquete: true,
    Outros: true
  });

  const toggleCategory = (cat: string) => {
    setOpenCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  // Sports group mapping - Futebol apenas conforme solicitado
  const sportsGroups: SportGroup[] = [
    {
      name: "Futebol",
      icon: "⚽",
      leagues: [
        { id: "BSA", name: "Brasileirão Série A", logo: "🇧🇷" },
        { id: "BSB", name: "Brasileirão Série B", logo: "🇧🇷" },
        { id: "PL", name: "Premier League", logo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
        { id: "PD", name: "La Liga (Espanha)", logo: "🇪🇸" },
        { id: "BL1", name: "Bundesliga (Alemanha)", logo: "🇩🇪" },
        { id: "SA", name: "Serie A (Itália)", logo: "🇮🇹" },
        { id: "FL1", name: "Ligue 1 (França)", logo: "🇫🇷" },
        { id: "CL", name: "Champions League", logo: "🇪🇺" },
        { id: "EL", name: "Europa League", logo: "🇪🇺" },
        { id: "LIB", name: "Copa Libertadores", logo: "🏆" },
        { id: "SUL", name: "Copa Sul-Americana", logo: "⭐" },
        { id: "MLS", name: "Major League Soccer", logo: "🇺🇸" },
        { id: "WC", name: "Copa do Mundo", logo: "🌍" },
        { id: "UNL", name: "UEFA Nations League", logo: "🇪🇺" }
      ]
    }
  ];

  return (
    <aside className="w-full lg:w-64 flex flex-col space-y-5">
      
      {/* Search and Quick Filters */}
      <div className="bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl flex flex-col space-y-3.5 shadow-xl select-none">
        
        {/* Glow corner line */}
        <div className="flex justify-between items-center pb-1">
          <h3 className="text-xs font-mono font-bold tracking-widest text-[#00FF00] uppercase flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#00FF00]" /> Painel de Pesquisa
          </h3>
        </div>

        {/* Input Text Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Pesquisar times ou ligas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#121214]/65 border border-white/10 rounded-xl pl-9 pr-3.5 py-2 font-semibold text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#00FF00] focus:ring-1 focus:ring-[#00FF00]/25 transition-all"
          />
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-zinc-500" />
        </div>

        {/* Live Filter Switch */}
        <button
          onClick={() => setFilterLiveOn(!filterLiveOn)}
          className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            filterLiveOn
              ? "bg-red-500/15 border-red-500/30 text-rose-400 shadow-[0_0_12px_rgba(239,68,68,0.2)]"
              : "bg-zinc-950/40 border-white/5 text-neutral-400 hover:text-white"
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>Apenas Jogos AO VIVO</span>
          </div>
          <Activity className="w-4 h-4" />
        </button>
      </div>

      {/* Sports Groups Accordion */}
      <div className="bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl flex flex-col space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h3 className="text-xs font-mono font-bold tracking-widest text-neutral-300 uppercase">
            🏆 Ligas Disponíveis (PHBET)
          </h3>
        </div>

        {/* General Overview Button */}
        <button
          onClick={() => setSelectedLeague("all")}
          className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            selectedLeague === "all"
              ? "bg-gradient-to-r from-[#00FF00] to-[#0066FF] text-black font-black"
              : "text-neutral-400 hover:text-white hover:bg-white/5"
          }`}
        >
          <div className="flex items-center space-x-2">
            <span>⚽</span>
            <span>Todos os Confrontos</span>
          </div>
        </button>

        {/* Loop Sports groups */}
        {sportsGroups.map((group) => {
          const isCategoryOpen = openCategories[group.name] ?? true;
          return (
            <div key={group.name} className="space-y-1">
              {/* Header Toggle */}
              <button
                onClick={() => toggleCategory(group.name)}
                className="w-full flex items-center justify-between py-1.5 px-1 text-[11px] font-bold text-neutral-400 uppercase tracking-wider hover:text-white border-b border-white/5"
              >
                <div className="flex items-center space-x-1.5">
                  <span>{group.icon}</span>
                  <span>{group.name}</span>
                </div>
                {isCategoryOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {/* Collapsed content container */}
              {isCategoryOpen && (
                <div className="flex flex-col space-y-0.5 pt-1 pl-1">
                  {group.leagues.map((lg) => {
                    const isSelected = selectedLeague.toUpperCase() === lg.id.toUpperCase();
                    return (
                      <button
                        key={lg.id}
                        onClick={() => setSelectedLeague(lg.id)}
                        className={`w-full flex items-center justify-between p-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#00FF00]/10 border border-[#00FF00]/25 text-[#00FF00] shadow-[0_0_10px_rgba(0,255,0,0.15)] font-bold ms-1"
                            : "text-neutral-400 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <span className="text-[13px]">{lg.logo}</span>
                          <span className="text-left select-none text-[11px] truncate">{lg.name}</span>
                        </div>
                        <span className={`text-[8px] font-mono px-1 py-0.5 rounded shrink-0 ${
                          isSelected 
                            ? "bg-[#00FF00]/20 text-[#00FF00]" 
                            : "bg-zinc-950 border border-white/5 text-neutral-500"
                        }`}>
                          {lg.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* User Favorite Clubs list */}
      <div className="bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl flex flex-col space-y-3 shadow-xl">
        <div className="flex justify-between items-center select-none">
          <h3 className="text-xs font-mono font-bold tracking-widest text-neutral-300 uppercase flex items-center gap-1.5">
            <Star className="w-4 h-4 text-[#00FF00]" /> Meus Favoritos
          </h3>
          <span className="text-[10px] font-mono text-neutral-500 font-bold">{favorites.length}</span>
        </div>

        {favorites.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-zinc-900 border-white/10 text-center">
            <p className="text-[11px] text-neutral-500 leading-normal font-sans">
              Favoritar clubes ou times para monitoramento rápido de suas cotações em tempo real!
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {favorites.map((fav) => (
              <div 
                key={fav}
                className="flex items-center space-x-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-zinc-900 border border-white/5 text-[10px] sm:text-xs text-neutral-100 font-semibold"
              >
                <span>{fav}</span>
                <button
                  onClick={() => toggleFavorite(fav)}
                  className="text-neutral-500 hover:text-red-400 transition-colors ml-1 font-bold font-mono cursor-pointer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Regulation block */}
      <div className="hidden lg:flex flex-col p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 text-left">
        <div className="flex items-center space-x-2 text-[#00FF00] mb-2">
          <Shield className="w-4 h-4" />
          <span className="text-[11px] font-bold tracking-wider font-mono">JOGO SEGURO PH BET</span>
        </div>
        <p className="text-[10px] text-neutral-400 leading-relaxed font-sans">
          Nossa plataforma foi desenvolvida para diversão de alto nível esportivo. Acompanhe os principais palpites e gerencie suas apostas em tempo real com toda a segurança.
        </p>
      </div>
    </aside>
  );
};
