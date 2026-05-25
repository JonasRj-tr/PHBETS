import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FirebaseService } from "../services/firebaseService";
import { Bell, ShieldAlert, LogOut, LogIn, PlusCircle, CheckCircle, Activity, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, setActivePage, onOpenAuthModal }) => {
  const { user, profile, notifications, clearNotification, deposit } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleDepositClick = async () => {
    if (!user) {
      onOpenAuthModal();
    } else {
      await deposit(250.00); // Adiciona créditos instantâneos
    }
  };

  const handleNavigation = (page: string) => {
    setActivePage(page);
    setShowNotifications(false);
  };

  return (
    <nav className="sticky top-0 z-50 h-16 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 bg-[#0a0a0a]/80 backdrop-blur-xl">
      {/* Brand logo custom styling from Sleek Interface theme */}
      <div 
        onClick={() => handleNavigation("home")} 
        className="flex items-center gap-2 cursor-pointer select-none"
      >
        <div className="w-8 h-8 bg-gradient-to-br from-[#00FF00] to-[#0066FF] rounded-lg flex items-center justify-center font-black text-black text-lg italic select-none">
          PH
        </div>
        <span className="text-xl sm:text-2xl font-black tracking-tighter italic text-white select-none">
          BET
        </span>
      </div>

      {/* Pages links desktop - Sleek style navigation */}
      <div className="hidden md:flex items-center gap-6 h-full">
        <button
          onClick={() => handleNavigation("home")}
          className={`text-xs font-semibold uppercase tracking-widest transition-all duration-200 h-full flex items-center border-b-2 px-1 cursor-pointer ${
            activePage === "home" 
              ? "text-[#00FF00] border-[#00FF00]" 
              : "text-gray-400 hover:text-white border-transparent"
          }`}
        >
          Esportes
        </button>
        <button
          onClick={() => handleNavigation("live")}
          className={`text-xs font-semibold uppercase tracking-widest transition-all duration-200 h-full flex items-center border-b-2 px-1 gap-1.5 cursor-pointer ${
            activePage === "live" 
              ? "text-[#00FF00] border-[#00FF00]" 
              : "text-gray-400 hover:text-white border-transparent"
          }`}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00FF00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00FF00]"></span>
          </span>
          <span>Ao Vivo</span>
        </button>
        <button
          onClick={() => handleNavigation("results")}
          className={`text-xs font-semibold uppercase tracking-widest transition-all duration-200 h-full flex items-center border-b-2 px-1 cursor-pointer ${
            activePage === "results" 
              ? "text-[#00FF00] border-[#00FF00]" 
              : "text-gray-400 hover:text-white border-transparent"
          }`}
        >
          Resultados
        </button>
        <button
          onClick={() => handleNavigation("leagues")}
          className={`text-xs font-semibold uppercase tracking-widest transition-all duration-200 h-full flex items-center border-b-2 px-1 cursor-pointer ${
            activePage === "leagues" 
              ? "text-[#00FF00] border-[#00FF00]" 
              : "text-gray-400 hover:text-white border-transparent"
          }`}
        >
          Campeonatos
        </button>
      </div>

      {/* Right control interactions wrapper */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            {/* User Profile Navigation Shortcut - Sleek dual tone border */}
            <button
              onClick={() => handleNavigation("profile")}
              className={`w-9 h-9 rounded-full border-2 flex items-center justify-center overflow-hidden transition-all ${
                activePage === "profile" 
                  ? "border-[#00FF00] shadow-[0_0_8px_rgba(0,255,0,0.3)]Scale" 
                  : "border-[#0066FF]"
              }`}
              title="Minha Conta"
            >
              <div className="w-full h-full bg-gradient-to-t from-zinc-800 to-zinc-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {profile?.email ? profile.email.slice(0, 2).toUpperCase() : "U"}
              </div>
            </button>

            {/* Polished custom Balance status widget from Sleek Interface Theme */}
            <div className="bg-white/5 border border-white/10 px-3 sm:px-4 py-1 rounded-full flex items-center gap-2 sm:gap-3 select-none">
              <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">Saldo</span>
              <span className="text-[#00FF00] font-mono font-bold text-xs sm:text-sm">
                R$ {profile?.balance !== undefined ? profile.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0,00"}
              </span>
              <button
                onClick={handleDepositClick}
                title="Depósito Rápido"
                className="w-5 h-5 sm:w-6 sm:h-6 bg-[#00FF00] hover:bg-emerald-400 active:scale-95 text-black font-black rounded-full flex items-center justify-center text-xs transition-colors cursor-pointer"
              >
                +
              </button>
            </div>

            {/* Notification alert bells */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-1.5 rounded-lg border border-white/10 bg-white/5 text-gray-400 hover:text-white transition-all ${showNotifications ? "bg-white/10 border-[#00FF00] text-[#00FF00]" : ""}`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#00FF00] text-black font-extrabold text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center border border-zinc-950 shadow-[0_0_6px_#00FF00]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.9)] z-50 overflow-hidden"
                  >
                    <div className="p-3 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest font-mono">Notificações</span>
                      <span className="text-[8px] text-[#00FF00] bg-[#00FF00]/10 px-1.5 py-0.5 rounded font-mono font-bold">Realtime</span>
                    </div>

                    <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-5 text-center text-xs text-gray-500 font-mono">
                          Zero alertas recebidos.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3 hover:bg-white/5 text-left flex gap-2 items-start transition-colors">
                            <span className="mt-0.5 text-[8px] text-[#00FF00]">●</span>
                            <div className="flex-1">
                              <h5 className="text-[11px] font-bold text-gray-200 leading-tight">{n.title}</h5>
                              <p className="text-[10px] text-gray-400 mt-1 leading-snug">{n.message}</p>
                              <span className="text-[8px] text-gray-500 font-mono block mt-1">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <button
                              onClick={() => clearNotification(n.id)}
                              className="text-[9px] text-gray-500 hover:text-[#00FF00] font-mono"
                            >
                              Limpar
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Admin trigger panel if administrative user is loaded */}
            {profile?.role === "admin" && (
              <button
                onClick={() => handleNavigation("admin")}
                title="Painel Admin"
                className={`p-1.5 rounded-lg text-xs flex items-center justify-center transition-all ${
                  activePage === "admin"
                    ? "bg-[#0066FF] text-white shadow-[0_0_12px_rgba(0,102,255,0.4)]"
                    : "bg-[#0066FF]/20 border border-[#0066FF]/30 text-white hover:bg-[#0066FF]/40"
                }`}
              >
                <ShieldAlert className="w-4 h-4 animate-pulse text-[#00FF00]" />
                <span className="hidden lg:inline ml-1 font-bold font-mono tracking-wide text-[10px]">ADMIN</span>
              </button>
            )}

            {/* Logout button */}
            <button
              onClick={() => FirebaseService.logOutUser()}
              title="Desconectar"
              className="p-1.5 rounded-lg border border-white/10 bg-white/5 text-gray-400 hover:text-red-400 hover:border-red-500/20 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#00FF00] to-[#0066FF] text-black font-black text-xs uppercase italic hover:opacity-90 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,255,0,0.3)] flex items-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Acessar</span>
          </button>
        )}
      </div>
    </nav>
  );
};
