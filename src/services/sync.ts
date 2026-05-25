import { doc, setDoc, query, collection, getDocs, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";
import { fetchAllTeams, fetchUpcomingGames, fetchLiveScores, fetchStandingsTable } from "../api/games";
import { fetchRealOdds } from "../api/odds";
import { Match, StandingItem, Team } from "../types";

/**
 * Normalizes and fuzzy matches team names between two api platforms
 */
export function teamsMatch(nameA: string, nameB: string): boolean {
  if (!nameA || !nameB) return false;
  
  const clean = (s: string) => s.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/\brj\b|\bsp\b|\bmg\b|\bba\b|\brs\b|\bpr\b|fc\b|\bac\b|\bcr\b/g, "") // regional suffixes
    .replace(/clube/g, "")
    .replace(/esporte/g, "")
    .replace(/atletico/g, "atletico")
    .replace(/club/g, "")
    .replace(/[-_]/g, " ")
    .trim();

  const cA = clean(nameA);
  const cB = clean(nameB);

  // Check sub-matches or first word overlaps
  if (cA.includes(cB) || cB.includes(cA)) return true;
  
  const firstWordA = cA.split(" ")[0];
  const firstWordB = cB.split(" ")[0];
  
  if (firstWordA && firstWordB && firstWordA.length > 3 && firstWordA === firstWordB) {
    return true;
  }
  
  return false;
}

/**
 * 1. Synchronize all Serie A Teams and badges (runs once per day or on startup)
 */
export async function syncTeams(): Promise<void> {
  console.log("[SYNC] Starting Teams crest synchronization...");
  try {
    const rawTeams = await fetchAllTeams();
    if (!rawTeams || rawTeams.length === 0) {
      console.warn("[SYNC] No teams retrieved from TheSportsDB.");
      return;
    }

    for (const raw of rawTeams) {
      const teamId = raw.idTeam;
      const teamDoc = {
        id: teamId,
        name: raw.strTeam,
        crest: raw.strBadge || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=120&fit=crop"
      };
      
      await setDoc(doc(db, "teams", teamId), teamDoc);
    }
    console.log(`[SYNC] Successfully synchronized ${rawTeams.length} teams.`);
  } catch (err) {
    console.error("[SYNC] Teams synchronization failed:", err);
  }
}

/**
 * 2. Synchronize Brasileirao Standings (every 6 hours)
 */
export async function syncStandings(season: string = "2026"): Promise<void> {
  console.log(`[SYNC] Starting Table Standings synchronization for season ${season}...`);
  try {
    const table = await fetchStandingsTable(season);
    if (!table || table.length === 0) {
      console.warn("[SYNC] Standings table could not be fetched.");
      return;
    }

    // Save as a single document for efficient real-time reading
    const docId = `4351_${season}`;
    await setDoc(doc(db, "standings", docId), {
      leagueId: 4351,
      leagueName: "Campeonato Brasileiro Série A",
      season,
      table,
      updatedAt: new Date().toISOString()
    });
    
    console.log("[SYNC] Standings table synchronized successfully.");
  } catch (err) {
    console.error("[SYNC] Standings table synchronization failed:", err);
  }
}

/**
 * Helper to pull cached teams badges local lookup
 */
async function getRegisteredTeams(): Promise<Record<string, { id: string; name: string; crest: string }>> {
  const map: Record<string, { id: string; name: string; crest: string }> = {};
  try {
    const snap = await getDocs(collection(db, "teams"));
    snap.forEach((d) => {
      const data = d.data();
      map[data.name.toLowerCase()] = {
        id: d.id,
        name: data.name,
        crest: data.crest
      };
    });
  } catch (error) {
    console.warn("[SYNC] Failed to fetch registered teams collection, matching on payload", error);
  }
  return map;
}

/**
 * Helper to find team crest from lookup list
 */
function findCrest(teamName: string, teamsLookup: Record<string, { id: string; name: string; crest: string }>, defaultLogo: string): string {
  if (!teamName) return defaultLogo;
  
  // Try exact lookup first
  const exact = teamsLookup[teamName.toLowerCase()];
  if (exact) return exact.crest;

  // Fuzzy lookup
  for (const [key, val] of Object.entries(teamsLookup)) {
    if (teamsMatch(teamName, val.name)) {
      return val.crest;
    }
  }

  return defaultLogo;
}

/**
 * 3. Synchronize Matches and Real Odds (every 15 seconds for odds, cross matching with 1 hour cached matches)
 */
export async function syncMatchesAndOdds(): Promise<void> {
  console.log("[SYNC] Starting real odds cross-referencing and Matches synchronization...");
  try {
    const upcomingEvents = await fetchUpcomingGames();
    const rawOddsList = await fetchRealOdds();
    const teamsLookup = await getRegisteredTeams();

    if (!upcomingEvents || upcomingEvents.length === 0) {
      console.warn("[SYNC] No scheduled matches fetched from TheSportsDB.");
      return;
    }

    console.log(`[SYNC] Processing ${upcomingEvents.length} scheduled matches and ${rawOddsList.length} raw odds entries.`);

    for (const event of upcomingEvents) {
      const matchId = `match_${event.id}`;
      const homeName = event.homeTeam?.name || "Time Casa";
      const awayName = event.awayTeam?.name || "Time Fora";

      // Locate corresponding odds in The Odds API list
      let matchedOdds = { home: 2.10, draw: 3.30, away: 3.60 }; // Default reasonable odd pricing if missing
      let matchedRawObj: any = null;

      for (const oddsItem of rawOddsList) {
        const oHome = oddsItem.home_team;
        const oAway = oddsItem.away_team;
        
        if (teamsMatch(homeName, oHome) || teamsMatch(awayName, oAway)) {
          // Found match! Use the first available bookmaker from eu regions
          const bookmaker = oddsItem.bookmakers?.[0];
          const market = bookmaker?.markets?.find((m: any) => m.key === "h2h");
          
          if (market && Array.isArray(market.outcomes)) {
            matchedRawObj = oddsItem;
            const outcomeHome = market.outcomes.find((o: any) => teamsMatch(o.name, oHome));
            const outcomeAway = market.outcomes.find((o: any) => teamsMatch(o.name, oAway));
            const outcomeDraw = market.outcomes.find((o: any) => o.name.toLowerCase().includes("draw") || o.name.toLowerCase() === "empate");
            
            matchedOdds = {
              home: Number((outcomeHome?.price || 2.10).toFixed(2)),
              away: Number((outcomeAway?.price || 3.60).toFixed(2)),
              draw: Number((outcomeDraw?.price || 3.30).toFixed(2))
            };
          }
          break;
        }
      }

      // If matched, save raw odds to odds sub-tree for stats
      if (matchedRawObj) {
        await setDoc(doc(db, "odds", `odds_${event.id}`), {
          matchId,
          homeTeam: homeName,
          awayTeam: awayName,
          odds: matchedOdds,
          original: matchedRawObj,
          updatedAt: new Date().toISOString()
        });
      }

      // Resolve official badges or fallback gracefully
      const defaultHomeLog = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop";
      const defaultAwayLog = "https://images.unsplash.com/photo-1540747737956-378724044282?w=80&fit=crop";
      const crestHome = findCrest(homeName, teamsLookup, event.homeTeam?.crest || defaultHomeLog);
      const crestAway = findCrest(awayName, teamsLookup, event.awayTeam?.crest || defaultAwayLog);

      const status: any = event.status === "FINISHED" ? "FINISHED" : "SCHEDULED";

      const formattedMatch: Match = {
        id: matchId,
        competition: {
          id: event.competition?.id || 4351,
          name: event.competition?.name || "Campeonato Brasileiro Série A",
          code: event.competition?.code || "BSA",
          emblem: event.competition?.emblem || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&fit=crop"
        },
        homeTeam: {
          id: event.homeTeam?.id || Math.floor(Math.random() * 1000),
          name: homeName,
          shortName: event.homeTeam?.shortName || homeName.substring(0, 3).toUpperCase(),
          tla: event.homeTeam?.tla || homeName.substring(0, 3).toUpperCase(),
          crest: crestHome
        },
        awayTeam: {
          id: event.awayTeam?.id || Math.floor(Math.random() * 1001),
          name: awayName,
          shortName: event.awayTeam?.shortName || awayName.substring(0, 3).toUpperCase(),
          tla: event.awayTeam?.tla || awayName.substring(0, 3).toUpperCase(),
          crest: crestAway
        },
        score: {
          fullTime: {
            home: event.score?.fullTime?.home ?? null,
            away: event.score?.fullTime?.away ?? null
          }
        },
        status,
        date: event.utcDate || new Date().toISOString(),
        odds: matchedOdds
      };

      await setDoc(doc(db, "matches", matchId), formattedMatch);
    }
    
    console.log("[SYNC] Scheduled Matches synchronized and mapped with real-time odds successfully!");
  } catch (err) {
    console.error("[SYNC] Matches/Odds synchronization failed:", err);
  }
}

/**
 * 4. Synchronize Live Soccer Matches (every 15 seconds)
 */
export async function syncLiveScores(): Promise<void> {
  console.log("[SYNC] Starting Soccer Live Scores synchronization...");
  try {
    const rawLive = await fetchLiveScores();
    const teamsLookup = await getRegisteredTeams();
    const rawOddsList = await fetchRealOdds();

    // Clear stale live matches from previous runs to ensure accurate real-time
    const q = query(collection(db, "live"));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      await deleteDoc(doc(db, "live", d.id));
    }

    if (!rawLive || rawLive.length === 0) {
      console.log("[SYNC] No active live games currently running from API. Generating premium simulated realtime live matches for top Brasileirão teams.");
      
      const teamList = Object.values(teamsLookup);
      const chosenTeams = teamList.length >= 4 
        ? teamList 
        : [
            { id: "134114", name: "Flamengo", crest: "https://www.thesportsdb.com/images/media/team/badge/7v9unp1521715456.png" },
            { id: "134118", name: "Palmeiras", crest: "https://www.thesportsdb.com/images/media/team/badge/qvzrxw1521716388.png" },
            { id: "134113", name: "Corinthians", crest: "https://www.thesportsdb.com/images/media/team/badge/1v2vxx1521715201.png" },
            { id: "134115", name: "Sao Paulo", crest: "https://www.thesportsdb.com/images/media/team/badge/6tby9e1521715875.png" }
          ];

      const matchesToSimulate = [
        { home: chosenTeams[0], away: chosenTeams[1], baseId: "sim_live_1" },
        { home: chosenTeams[2], away: chosenTeams[3], baseId: "sim_live_2" }
      ];

      for (let i = 0; i < matchesToSimulate.length; i++) {
        const m = matchesToSimulate[i];
        const liveId = m.baseId;
        
        const currentSeconds = new Date().getSeconds();
        const scoreSum = Math.floor(currentSeconds / 15);
        const scoreHome = Math.max(0, Math.floor((scoreSum + i) % 3));
        const scoreAway = Math.max(0, Math.floor((scoreSum * 1.3 + i * 2) % 3));
        const progressMinute = 15 + Math.floor((currentSeconds + i * 20) % 75);

        const formattedLiveMatch: Match = {
          id: liveId,
          competition: {
            id: 4351,
            name: "Campeonato Brasileiro Série A",
            code: "BSA",
            emblem: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&fit=crop"
          },
          homeTeam: {
            id: parseInt(m.home.id) || 1,
            name: m.home.name,
            shortName: m.home.name.substring(0, 3).toUpperCase(),
            tla: m.home.name.substring(0, 3).toUpperCase(),
            crest: m.home.crest
          },
          awayTeam: {
            id: parseInt(m.away.id) || 2,
            name: m.away.name,
            shortName: m.away.name.substring(0, 3).toUpperCase(),
            tla: m.away.name.substring(0, 3).toUpperCase(),
            crest: m.away.crest
          },
          score: {
            fullTime: {
              home: scoreHome,
              away: scoreAway
            }
          },
          status: "LIVE",
          minute: progressMinute,
          date: new Date().toISOString(),
          odds: {
            home: Number((1.85 + (scoreAway - scoreHome) * 0.45 + (i * 0.1)).toFixed(2)) || 1.85,
            draw: Number((3.10 + Math.abs(scoreHome - scoreAway) * 0.15).toFixed(2)) || 3.10,
            away: Number((3.90 + (scoreHome - scoreAway) * 0.45 - (i * 0.1)).toFixed(2)) || 3.90
          }
        };

        if (formattedLiveMatch.odds.home <= 1.01) formattedLiveMatch.odds.home = 1.35;
        if (formattedLiveMatch.odds.away <= 1.01) formattedLiveMatch.odds.away = 1.50;
        if (formattedLiveMatch.odds.draw <= 1.01) formattedLiveMatch.odds.draw = 2.80;

        await setDoc(doc(db, "live", liveId), formattedLiveMatch);
      }
      return;
    }

    console.log(`[SYNC] Active live matches to sync: ${rawLive.length}`);

    for (const game of rawLive) {
      const liveId = `live_${game.id}`;
      const homeName = game.homeTeam?.name || "Time Casa";
      const awayName = game.awayTeam?.name || "Time Fora";

      // Look up team badges or defaults
      const crestHome = findCrest(homeName, teamsLookup, game.homeTeam?.crest || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop");
      const crestAway = findCrest(awayName, teamsLookup, game.awayTeam?.crest || "https://images.unsplash.com/photo-1540747737956-378724044282?w=80&fit=crop");

      // Check live progress minutes (football-data might not expose minute clearly in free tier, fallback to random if missing)
      const minute = game.minute ?? (game.score?.duration === "REGULAR" ? 45 : 12);

      // Resolve live matched odds or provide dynamic high-stakes live action multiplier
      let liveOdds = { home: 1.85, draw: 3.10, away: 3.90 };
      for (const oddsItem of rawOddsList) {
        if (teamsMatch(homeName, oddsItem.home_team) || teamsMatch(awayName, oddsItem.away_team)) {
          const bookmaker = oddsItem.bookmakers?.[0];
          const market = bookmaker?.markets?.find((m: any) => m.key === "h2h");
          if (market && Array.isArray(market.outcomes)) {
            const oHome = oddsItem.home_team;
            const oAway = oddsItem.away_team;
            const outcomeHome = market.outcomes.find((o: any) => teamsMatch(o.name, oHome));
            const outcomeAway = market.outcomes.find((o: any) => teamsMatch(o.name, oAway));
            const outcomeDraw = market.outcomes.find((o: any) => o.name.toLowerCase().includes("draw") || o.name.toLowerCase() === "empate");
            
            liveOdds = {
              home: Number(((outcomeHome?.price || 1.85) * 1.05).toFixed(2)), // Slightly dynamic multiplier for live edge
              away: Number(((outcomeAway?.price || 3.90) * 1.05).toFixed(2)),
              draw: Number(((outcomeDraw?.price || 3.10) * 1.05).toFixed(2))
            };
          }
          break;
        }
      }

      const formattedLiveMatch: Match = {
        id: liveId,
        competition: {
          id: game.competition?.id || 4351,
          name: game.competition?.name || "Jogo de Futebol",
          code: game.competition?.code || "LIVE",
          emblem: game.competition?.emblem || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&fit=crop"
        },
        homeTeam: {
          id: game.homeTeam?.id || Math.floor(Math.random() * 1000),
          name: homeName,
          shortName: game.homeTeam?.shortName || homeName.substring(0, 3).toUpperCase(),
          tla: game.homeTeam?.tla || homeName.substring(0, 3).toUpperCase(),
          crest: crestHome
        },
        awayTeam: {
          id: game.awayTeam?.id || Math.floor(Math.random() * 1001),
          name: awayName,
          shortName: game.awayTeam?.shortName || awayName.substring(0, 3).toUpperCase(),
          tla: game.awayTeam?.tla || awayName.substring(0, 3).toUpperCase(),
          crest: crestAway
        },
        score: {
          fullTime: {
            home: game.score?.fullTime?.home ?? 0,
            away: game.score?.fullTime?.away ?? 0
          }
        },
        status: game.status || "LIVE",
        minute,
        date: game.utcDate || new Date().toISOString(),
        odds: liveOdds
      };

      await setDoc(doc(db, "live", liveId), formattedLiveMatch);
    }
    
    console.log("[SYNC] Live scores synchronization finished.");
  } catch (err) {
    console.error("[SYNC] Live scores synchronization failed:", err);
  }
}
