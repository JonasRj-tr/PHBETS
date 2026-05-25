import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "firebase/auth";
import { FirebaseService } from "../services/firebaseService";
import { UserProfile, Bet, SiteNotification } from "../types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  bets: Bet[];
  notifications: SiteNotification[];
  loading: boolean;
  addNotification: (title: string, message: string, type: "info" | "win" | "lost" | "promo") => void;
  clearNotification: (id: string) => void;
  toggleFavorite: (teamTag: string) => Promise<void>;
  deposit: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [notifications, setNotifications] = useState<SiteNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial mock loading notification
  useEffect(() => {
    addNotification(
      "Bem-vindo ao PH Bet!",
      "Aproveite nossa cobertura esportiva ao vivo com odds premium atualizadas em tempo real.",
      "promo"
    );
  }, []);

  const addNotification = (title: string, message: string, type: "info" | "win" | "lost" | "promo") => {
    const newNotif: SiteNotification = {
      id: "notif_" + Date.now() + Math.random().toString(36).substring(7),
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 49)]); // cap at 50
  };

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const toggleFavorite = async (teamTag: string) => {
    if (!profile) return;
    try {
      const nextFavs = await FirebaseService.toggleFavorite(profile.uid, teamTag);
      setProfile(prev => prev ? { ...prev, favorites: nextFavs } : null);
      addNotification("Favoritos Atualizados", `${teamTag} foi ${nextFavs.includes(teamTag) ? "adicionado" : "removido"} de seus favoritos.`, "info");
    } catch (err) {
      console.error(err);
    }
  };

  const deposit = async (amount: number) => {
    if (!profile) return;
    try {
      const nextBalance = await FirebaseService.depositBalance(profile.uid, amount);
      setProfile(prev => prev ? { ...prev, balance: nextBalance } : null);
      addNotification("Depósito Recebido", `R$ ${amount.toFixed(2)} depositados com sucesso em sua conta.`, "win");
    } catch (err) {
      console.error(err);
    }
  };

  // Monitor Authentication and real-time links
  useEffect(() => {
    const unsubAuth = FirebaseService.listenToAuth(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        try {
          // Get profile
          const userProf = await FirebaseService.getUserProfile(authUser.uid);
          setProfile(userProf);

          // Listen real-time to profile Changes
          const unsubProfile = FirebaseService.listenToProfile(authUser.uid, (updatedProf) => {
            setProfile(updatedProf);
          });

          // Listen real-time to bets
          const unsubBets = FirebaseService.listenToUserBets(authUser.uid, (updatedBets) => {
            // Check if any bet state transitioned to notify user!
            setBets(prevBets => {
              if (prevBets.length > 0) {
                updatedBets.forEach(newB => {
                  const oldB = prevBets.find(ob => ob.id === newB.id);
                  if (oldB && oldB.status === "pending" && newB.status !== "pending") {
                    if (newB.status === "won") {
                      addNotification(
                        "Aposta Vencedora! 🎉",
                        `Seu bilhete de R$ ${newB.amount} em ${newB.homeTeam} vs ${newB.awayTeam} faturou R$ ${newB.potentialPayout}!`,
                        "win"
                      );
                    } else if (newB.status === "lost") {
                      addNotification(
                        "Bilhete Finalizado",
                        `Sua aposta em ${newB.homeTeam} vs ${newB.awayTeam} infelizmente não bateu.`,
                        "lost"
                      );
                    }
                  }
                });
              }
              return updatedBets;
            });
          });

          setLoading(false);

          return () => {
            unsubProfile();
            unsubBets();
          };
        } catch (err) {
          console.error("Error setting up Firestore listener subscriptions:", err);
          setLoading(false);
        }
      } else {
        setProfile(null);
        setBets([]);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        bets,
        notifications,
        loading,
        addNotification,
        clearNotification,
        toggleFavorite,
        deposit
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be wrapped inside AuthProvider");
  }
  return context;
};
