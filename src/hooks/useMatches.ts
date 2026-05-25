import { useState, useEffect } from "react";
import { collection, doc, onSnapshot, query, limit } from "firebase/firestore";
import { db } from "../services/firebase";
import { Match, StandingItem } from "../types";

export interface UseMatchesValue {
  matches: Match[];
  liveMatches: Match[];
  standings: StandingItem[];
  loading: boolean;
  error: string | null;
}

/**
 * Custom React Hook for Zero-Latency Real-Time odds and match data feed with Local Storage caching
 */
export function useMatches(): UseMatchesValue {
  const [matches, setMatches] = useState<Match[]>(() => {
    const cached = localStorage.getItem("phbet_cache_matches");
    return cached ? JSON.parse(cached) : [];
  });
  
  const [liveMatches, setLiveMatches] = useState<Match[]>(() => {
    const cached = localStorage.getItem("phbet_cache_live");
    return cached ? JSON.parse(cached) : [];
  });

  const [standings, setStandings] = useState<StandingItem[]>(() => {
    const cached = localStorage.getItem("phbet_cache_standings");
    return cached ? JSON.parse(cached) : [];
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    let isSubscribed = true;

    // 1. Subscribe to /matches (upcoming/scheduled Serie A fixtures)
    const matchesRef = collection(db, "matches");
    const unsubscribeMatches = onSnapshot(
      matchesRef,
      (snapshot) => {
        if (!isSubscribed) return;
        const matchesData: Match[] = [];
        snapshot.forEach((doc) => {
          matchesData.push(doc.data() as Match);
        });
        
        // Sort matches by date
        matchesData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        setMatches(matchesData);
        localStorage.setItem("phbet_cache_matches", JSON.stringify(matchesData));
        setError(null);
      },
      (err) => {
        console.error("Firestore [matches] subscription error: ", err);
        if (isSubscribed) setError(`Erro ao carregar partidas agendadas: ${err.message}`);
      }
    );

    // 2. Subscribe to /live (realtime inplay events soccer)
    const liveRef = collection(db, "live");
    const unsubscribeLive = onSnapshot(
      liveRef,
      (snapshot) => {
        if (!isSubscribed) return;
        const liveData: Match[] = [];
        snapshot.forEach((doc) => {
          liveData.push(doc.data() as Match);
        });
        
        setLiveMatches(liveData);
        localStorage.setItem("phbet_cache_live", JSON.stringify(liveData));
        setLoading(false);
      },
      (err) => {
        console.error("Firestore [live] subscription error: ", err);
        if (isSubscribed) setError(`Erro ao carregar partidas ao vivo: ${err.message}`);
        setLoading(false);
      }
    );

    // 3. Subscribe to /standings/4351_2026 (Brasileirao current table standings)
    const standingsDocRef = doc(db, "standings", "4351_2026");
    const unsubscribeStandings = onSnapshot(
      standingsDocRef,
      (snapshot) => {
        if (!isSubscribed) return;
        if (snapshot.exists()) {
          const data = snapshot.data();
          const list: StandingItem[] = data.table || [];
          setStandings(list);
          localStorage.setItem("phbet_cache_standings", JSON.stringify(list));
        }
      },
      (err) => {
        console.error("Firestore [standings] subscription error: ", err);
      }
    );

    return () => {
      isSubscribed = false;
      unsubscribeMatches();
      unsubscribeLive();
      unsubscribeStandings();
    };
  }, []);

  return {
    matches,
    liveMatches,
    standings,
    loading: loading && matches.length === 0 && liveMatches.length === 0,
    error
  };
}
