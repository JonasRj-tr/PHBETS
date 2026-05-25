import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { BetSlip } from "./components/BetSlip";
import { AuthModal } from "./components/AuthModal";
import { Loader } from "./components/Loader";

// Views
import { Home } from "./pages/Home";
import { Live } from "./pages/Live";
import { ResultsView } from "./components/ResultsView";
import { LeaguesView } from "./components/LeaguesView";
import { UserProfileView } from "./components/UserProfileView";
import { AdminPanel } from "./components/AdminPanel";

import { Match } from "./types";
import { FootballService } from "./services/footballService";
import { ESPNService } from "./services/espnService";
import { Trophy, Gift, ArrowBigUpDash, ShieldCheck } from "lucide-react";
import { IntroSplash } from "./components/IntroSplash";

function AppContent() {
  const { user, profile, loading: authLoading } = useAuth();
  const [activePage, setActivePage] = useState<string>("home");
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    return !sessionStorage.getItem("phbet_intro_complete");
  });

  // Selected filters inside Sidebar
  const [selectedLeague, setSelectedLeague] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterLiveOn, setFilterLiveOn] = useState<boolean>(false);

  // Active user interactive bet slip selection
  const [activeSelection, setActiveSelection] = useState<{
    match: Match;
    betType: "home" | "draw" | "away";
    odds: number;
  } | null>(null);

  // Authenticate Modal triggers
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Match polling controller
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  // Import ESPNService
  const fetchMatchesData = async () => {
    try {
      // First, fetch live ESPN matches based on the current context sport or league
      // This is fast and optimized thanks to the server's smart 30s in-memory caching!
      const espnMatches = await ESPNService.getMatches("all", selectedLeague);
      setMatches(espnMatches);
    } catch (error) {
      console.error("API Polling Error:", error);
      // Fallback to simulated if absolute crash
      try {
        const simData = await FootballService.getMatches();
        setMatches(simData);
      } catch (fErr) {
        console.error("Critical fallback failed:", fErr);
      }
    } finally {
      setMatchesLoading(false);
    }
  };

  useEffect(() => {
    setMatchesLoading(true);
    fetchMatchesData();
  }, [selectedLeague]);

  useEffect(() => {
    // 15-second client polling interval (coupled with 30s server cache is optimal and avoids browser lag)
    const pollInterval = setInterval(fetchMatchesData, 15000);
    return () => clearInterval(pollInterval);
  }, [selectedLeague]);

  const handleSelectOdds = (match: Match, betType: "home" | "draw" | "away", odds: number) => {
    setActiveSelection({ match, betType, odds });
  };

  const handleClearSelection = () => {
    setActiveSelection(null);
  };

  // Filter matches based on sidebar selection, search term and live toggle
  const filteredMatches = matches.filter(m => {
    // 1. League Filter
    if (selectedLeague !== "all" && m.competition.code.toUpperCase() !== selectedLeague.toUpperCase()) {
      return false;
    }
    // 2. Live Only Filter
    if (filterLiveOn && m.status !== "LIVE" && m.status !== "IN_PLAY") {
      return false;
    }
    // 3. Search text matching (team name or league name)
    if (searchTerm) {
      const query = searchTerm.toLowerCase().trim();
      const matchHome = m.homeTeam.name.toLowerCase().includes(query) || m.homeTeam.shortName?.toLowerCase().includes(query);
      const matchAway = m.awayTeam.name.toLowerCase().includes(query) || m.awayTeam.shortName?.toLowerCase().includes(query);
      const matchComp = m.competition.name.toLowerCase().includes(query);
      return matchHome || matchAway || matchComp;
    }
    return true;
  });

  if (showIntro) {
    return (
      <IntroSplash
        onComplete={() => {
          sessionStorage.setItem("phbet_intro_complete", "true");
          setShowIntro(false);
        }}
      />
    );
  }

  if (authLoading) {
    return <Loader fullScreen size="lg" />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-100 flex flex-col font-sans select-none relative pb-10">
      {/* Visual Ambient particles layers */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 opacity-25">
        <div className="absolute top-[10%] left-[20%] w-[350px] h-[350px] rounded-full bg-[#00FF00]/10 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[15%] w-[450px] h-[450px] rounded-full bg-[#0066FF]/10 blur-[150px]" />
      </div>

      {/* Main navigation controller */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main grid body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 z-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT Sidebar shortcuts (Collapses on small screens) */}
          <div className="lg:col-span-3">
            <Sidebar
              selectedLeague={selectedLeague}
              setSelectedLeague={setSelectedLeague}
              favorites={profile?.favorites || []}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterLiveOn={filterLiveOn}
              setFilterLiveOn={setFilterLiveOn}
            />
          </div>

          {/* MIDDLE Main Contents layout */}
          <div className="lg:col-span-6 space-y-6">
            {activePage === "home" && (
              <Home
                onSelectOdds={handleSelectOdds}
                activeSelection={activeSelection}
              />
            )}
            {activePage === "live" && (
              <Live
                onSelectOdds={handleSelectOdds}
                activeSelection={activeSelection}
              />
            )}
            {activePage === "results" && (
              <ResultsView
                matches={matches}
                loading={matchesLoading}
              />
            )}
            {activePage === "leagues" && (
              <LeaguesView />
            )}
            {activePage === "profile" && (
              <UserProfileView />
            )}
            {activePage === "admin" && profile?.role === "admin" && (
              <AdminPanel
                matches={matches}
                onRefreshMatches={fetchMatchesData}
              />
            )}
          </div>

          {/* RIGHT Sidebar: Interactive Wager Cup / BetSlip */}
          <div className="lg:col-span-3 space-y-6">
            <BetSlip
              activeSelection={activeSelection}
              clearSelection={handleClearSelection}
            />

            {/* Quick sports support info overview */}
            <div className="bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl text-left shadow-lg">
              <span className="text-[10px] font-mono font-black text-[#00FF00] uppercase tracking-widest block mb-1">
                🏆 Suporte PH Bet Premium
              </span>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Tem dúvidas sobre nosso sistema de apostas ou cotações em tempo real? Fale com nosso suporte premium ou adicione novos créditos na sua conta instantaneamente!
              </p>
              <div className="flex gap-2.5 mt-3.5">
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex-1 text-[10px] font-mono py-1.5 rounded-lg bg-gradient-to-r from-[#00FF00]/10 to-[#0066FF]/10 hover:from-[#00FF00]/20 hover:to-[#0066FF]/20 text-[#00FF00] border border-[#00FF00]/20 font-bold uppercase transition-all active:scale-95 cursor-pointer text-center"
                >
                  Novo Registro 🔑
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer copyright */}
      <footer className="mt-12 py-6 border-t border-white/10 text-center text-[10px] font-mono text-zinc-600 select-none px-4">
        <p>© {new Date().getFullYear()} PH Bet Vera Premium Group. Todos os direitos reservados. Jogue com moderação.</p>
        <p className="mt-1 text-zinc-700">Desenvolvido em ambiente sandboxed Cloud-Run.</p>
      </footer>

      {/* Auth Portal overlay */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
