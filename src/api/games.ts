import { StandingItem, Team } from "../types";

const SPORTSDB_BASE = "https://www.thesportsdb.com/api/v1/json/123";
// O token será injetado pelo backend (server.ts) ou usado diretamente aqui caso chamado do server.ts
// Se estiver no browser, será falho. Mas `src/api/games.ts` no momento é chamado pelo `sync.ts` no server.js
const FOOTBALL_DATA_BASE = "https://api.football-data.org/v4";
const FOOTBALL_TOKEN = "8db078e44daf4a59854ca187db99ad2e";

const fetchOptions = {
  headers: {
    "X-Auth-Token": FOOTBALL_TOKEN
  }
};

/**
 * Fetch all teams (using TheSportsDB for logos, as requested)
 */
export async function fetchAllTeams(): Promise<any[]> {
  try {
    const res = await fetch(`${SPORTSDB_BASE}/lookup_all_teams.php?id=4351`);
    if (!res.ok) throw new Error(`TheSportsDB teams error: ${res.status}`);
    const data = await res.json();
    return data.teams || [];
  } catch (error) {
    console.error("Error fetching teams from TheSportsDB:", error);
    return [];
  }
}

// Caching objects to prevent football-data API rate limit (10 hits/minute)
let upcomingCache: any = null;
let upcomingCacheTime: number = 0;
const UPCOMING_TTL = 30 * 60 * 1000; // 30 minutes cache for matches

let liveCache: any = null;
let liveCacheTime: number = 0;
const LIVE_TTL = 30 * 1000; // 30 seconds cache for live (we rely on simulated increments for rapid real-time feel between fetches)

let standingsCache: any = null;
let standingsCacheTime: number = 0;
const STANDINGS_TTL = 60 * 60 * 1000; // 1 hour cache

/**
 * Fetch upcoming matches for Campeonato Brasileiro (id: 2013 on football-data.org)
 * and Premier League, La Liga, etc. We'll filter for BSA (2013) by default.
 */
export async function fetchUpcomingGames(): Promise<any[]> {
  const now = Date.now();
  if (upcomingCache && (now - upcomingCacheTime < UPCOMING_TTL)) {
    return upcomingCache;
  }
  
  try {
    // 2013 = Campeonato Brasileiro Série A
    const res = await fetch(`${FOOTBALL_DATA_BASE}/competitions/2013/matches?status=SCHEDULED`, fetchOptions);
    if (!res.ok) throw new Error(`Football-Data matches error: ${res.status}`);
    const data = await res.json();
    upcomingCache = data.matches || [];
    upcomingCacheTime = now;
    return upcomingCache;
  } catch (error) {
    console.error("Error fetching matches from Football-Data.org:", error);
    return upcomingCache || [];
  }
}

/**
 * Fetch live scores for all Soccer match events
 */
export async function fetchLiveScores(): Promise<any[]> {
  const now = Date.now();
  if (liveCache && (now - liveCacheTime < LIVE_TTL)) {
    return liveCache;
  }
  
  try {
    const res = await fetch(`${FOOTBALL_DATA_BASE}/matches?status=IN_PLAY,PAUSED`, fetchOptions);
    if (!res.ok) {
      console.warn(`[Football-Data] Live score fetch returned error status: ${res.status}`);
      return liveCache || [];
    }
    const data = await res.json();
    liveCache = data.matches || [];
    liveCacheTime = now;
    return liveCache;
  } catch (error: any) {
    console.log("[Football-Data] Fallback or connection issue on live scores:", error.message || error);
    return liveCache || [];
  }
}

/**
 * Fetch standings table for Campeonato Brasileiro (id: 2013 on football-data.org)
 */
export async function fetchStandingsTable(season: string = "2024"): Promise<StandingItem[]> {
  const now = Date.now();
  if (standingsCache && (now - standingsCacheTime < STANDINGS_TTL)) {
    return standingsCache;
  }
  
  try {
    const res = await fetch(`${FOOTBALL_DATA_BASE}/competitions/2013/standings`, fetchOptions);
    if (!res.ok) throw new Error(`Football-Data standings error: ${res.status}`);
    const data = await res.json();
    
    // Football-data.org standings structure
    if (data.standings && data.standings.length > 0) {
      const table = data.standings[0].table || [];
      const formatted = table.map((item: any) => ({
        position: item.position,
        team: {
          id: item.team.id,
          name: item.team.name,
          crest: item.team.crest || "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=80&fit=crop"
        },
        playedGames: item.playedGames,
        won: item.won,
        draw: item.draw,
        lost: item.lost,
        points: item.points,
        goalsFor: item.goalsFor,
        goalsAgainst: item.goalsAgainst,
        goalDifference: item.goalDifference
      }));
      
      standingsCache = formatted;
      standingsCacheTime = now;
      return formatted;
    }
    return standingsCache || [];
  } catch (error) {
    console.error("Error fetching standings table from Football-Data.org:", error);
    return standingsCache || [];
  }
}

