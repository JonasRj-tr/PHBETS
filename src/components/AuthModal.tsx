import React, { useState } from "react";
import { FirebaseService } from "../services/firebaseService";
import { X, Play, Shield, Lock, CreditCard, HelpCircle, Key, Mail } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Recovery trigger state
  const [showRecoveryMessage, setShowRecoveryMessage] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setShowRecoveryMessage(false);

    if (!email || !password) {
      setErrorMessage("Por favor, preencha todos os campos.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await FirebaseService.signUpUser(email, password);
      } else {
        await FirebaseService.logInUser(email, password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setErrorMessage("Este e-mail já está sendo utilizado.");
      } else if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setErrorMessage("Credenciais inválidas. Tente novamente.");
      } else {
        setErrorMessage(err.message || "Erro de autenticação.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordRecovery = async () => {
    if (!email) {
      setErrorMessage("Por favor, digite seu e-mail acima para solicitar a recuperação.");
      return;
    }
    setLoading(true);
    try {
      await FirebaseService.resetPassword(email);
      setShowRecoveryMessage(true);
      setErrorMessage(null);
    } catch (err: any) {
      setErrorMessage("Erro ao enviar recuperação: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPresetAccount = (type: "admin" | "test") => {
    setErrorMessage(null);
    setShowRecoveryMessage(false);
    if (type === "admin") {
      setEmail("phbet@x.com");
      setPassword("phbet4321");
    } else {
      const randId = Math.floor(Math.random() * 1000);
      setEmail(`jogador${randId}@phbet.com`);
      setPassword("phbet_senha123");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md" />

      {/* Auth Card container with glowing properties */}
      <div className="relative w-full max-w-md bg-[#0a0a0a]/95 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Glow corner indicator */}
        <div className="absolute top-0 right-0 w-32 h-[3px] bg-[#00FF00] shadow-[0_0_12px_#00FF00]" />

        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Heading title */}
        <div className="text-center mb-6">
          <h3 className="text-2xl font-extrabold text-white tracking-tight leading-none uppercase">
            PH <span className="text-[#00FF00]">Bet</span>
          </h3>
          <p className="text-[10px] uppercase font-mono tracking-widest text-[#00FF00] mt-1.5 font-bold">
            {isSignUp ? "Criar Minha Conta" : "Fazer Login Premium"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {/* Email input field */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[10px] font-mono tracking-wider text-neutral-400">ENDEREÇO DE E-MAIL</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="exemplo@phbet.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-950/60 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 font-bold font-mono text-white text-sm focus:outline-none focus:border-[#00FF00]"
              />
            </div>
          </div>

          {/* Password input field */}
          <div className="flex flex-col space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono tracking-wider text-neutral-400">SENHA DE SEGURANÇA</label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={handlePasswordRecovery}
                  className="text-[9px] font-semibold text-[#00FF00] hover:underline"
                >
                  Esqueci a senha
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-950/60 border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 font-bold font-mono text-white text-sm focus:outline-none focus:border-[#00FF00]"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="text-[11px] font-mono text-red-400 bg-red-950/20 border border-red-500/20 p-2.5 rounded-xl text-center">
              {errorMessage}
            </div>
          )}

          {showRecoveryMessage && (
            <div className="text-[11px] font-mono text-[#00FF00] bg-[#00FF00]/15 border border-[#00FF00]/25 p-2.5 rounded-xl text-center">
              Instruções de recuperação enviadas para o e-mail informado!
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#00FF00] hover:bg-emerald-400 disabled:opacity-50 text-neutral-950 font-black tracking-wider uppercase text-xs transition-all shadow-[0_0_12px_rgba(0,255,0,0.35)] cursor-pointer"
          >
            {loading ? "Processando..." : isSignUp ? "Criar Conta Premiada" : "Fazer Login"}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-neutral-500 select-none">
          {isSignUp ? "Já tem registro?" : "Novato na plataforma?"}{" "}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMessage(null);
            }}
            className="text-[#00FF00] hover:underline font-bold"
          >
            {isSignUp ? "Conectar aqui" : "Cadastrar agora grátis"}
          </button>
        </div>
      </div>
    </div>
  );
};
