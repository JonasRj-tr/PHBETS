import { Match, StandingItem, TopScorer } from "../types";
import { fetchServer } from "./api";

// Fallback data generators for premium presentation when football api is unavailable
const LEAGUE_FALLBACK_STANDINGS: Record<string, StandingItem[]> = {
  BSA: [
    { position: 1, team: { id: 1, name: "Flamengo", crest: "https://crests.theaudiodb.com/images/media/team/badge/xqruws1422030999.png" }, playedGames: 10, won: 7, draw: 2, lost: 1, points: 23, goalsFor: 18, goalsAgainst: 8, goalDifference: 10 },
    { position: 2, team: { id: 2, name: "Palmeiras", crest: "https://crests.theaudiodb.com/images/media/team/badge/uypytu1422031154.png" }, playedGames: 10, won: 6, draw: 3, lost: 1, points: 21, goalsFor: 15, goalsAgainst: 6, goalDifference: 9 },
    { position: 3, team: { id: 3, name: "Botafogo", crest: "https://crests.theaudiodb.com/images/media/team/badge/8vwwuu1422031102.png" }, playedGames: 10, won: 6, draw: 2, lost: 2, points: 20, goalsFor: 17, goalsAgainst: 10, goalDifference: 7 },
    { position: 4, team: { id: 4, name: "São Paulo", crest: "https://crests.theaudiodb.com/images/media/team/badge/pwsurt1422031024.png" }, playedGames: 10, won: 5, draw: 3, lost: 2, points: 18, goalsFor: 14, goalsAgainst: 9, goalDifference: 5 },
    { position: 5, team: { id: 5, name: "Atlético Mineiro", crest: "https://crests.theaudiodb.com/images/media/team/badge/9qpwxv1422031131.png" }, playedGames: 10, won: 4, draw: 4, lost: 2, points: 16, goalsFor: 13, goalsAgainst: 11, goalDifference: 2 }
  ],
  PL: [
    { position: 1, team: { id: 65, name: "Manchester City", crest: "https://crests.theaudiodb.com/images/media/team/badge/vwpvtr1422030730.png" }, playedGames: 12, won: 9, draw: 2, lost: 1, points: 29, goalsFor: 32, goalsAgainst: 12, goalDifference: 20 },
    { position: 2, team: { id: 64, name: "Liverpool FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/ykfqqv1469032733.png" }, playedGames: 12, won: 8, draw: 3, lost: 1, points: 27, goalsFor: 28, goalsAgainst: 10, goalDifference: 18 },
    { position: 3, team: { id: 57, name: "Arsenal FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/vqupxq1422030616.png" }, playedGames: 12, won: 8, draw: 2, lost: 2, points: 26, goalsFor: 25, goalsAgainst: 11, goalDifference: 14 },
    { position: 4, team: { id: 61, name: "Chelsea FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/tuxvwy1422030588.png" }, playedGames: 12, won: 7, draw: 3, lost: 2, points: 24, goalsFor: 22, goalsAgainst: 13, goalDifference: 9 },
    { position: 5, team: { id: 73, name: "Tottenham Hotspur", crest: "https://crests.theaudiodb.com/images/media/team/badge/orvtsq1471317056.png" }, playedGames: 12, won: 6, draw: 2, lost: 4, points: 20, goalsFor: 19, goalsAgainst: 16, goalDifference: 3 }
  ],
  PD: [
    { position: 1, team: { id: 86, name: "Real Madrid CF", crest: "https://crests.theaudiodb.com/images/media/team/badge/g89t751422030919.png" }, playedGames: 11, won: 9, draw: 1, lost: 1, points: 28, goalsFor: 26, goalsAgainst: 7, goalDifference: 19 },
    { position: 2, team: { id: 81, name: "FC Barcelona", crest: "https://crests.theaudiodb.com/images/media/team/badge/pzxqvv1431940176.png" }, playedGames: 11, won: 8, draw: 2, lost: 1, points: 26, goalsFor: 29, goalsAgainst: 11, goalDifference: 18 },
    { position: 3, team: { id: 78, name: "Atlético Madrid", crest: "https://crests.theaudiodb.com/images/media/team/badge/6c66t91505372132.png" }, playedGames: 11, won: 6, draw: 4, lost: 1, points: 22, goalsFor: 18, goalsAgainst: 8, goalDifference: 10 },
    { position: 4, team: { id: 90, name: "Real Betis Balompié", crest: "https://crests.theaudiodb.com/images/media/team/badge/wyruux1422030836.png" }, playedGames: 11, won: 5, draw: 4, lost: 2, points: 19, goalsFor: 15, goalsAgainst: 12, goalDifference: 3 },
    { position: 5, team: { id: 94, name: "Real Sociedad de Fútbol", crest: "https://crests.theaudiodb.com/images/media/team/badge/vruqqv1422030855.png" }, playedGames: 11, won: 5, draw: 3, lost: 3, points: 18, goalsFor: 14, goalsAgainst: 11, goalDifference: 3 }
  ],
  CL: [
    { position: 1, team: { id: 86, name: "Real Madrid CF", crest: "https://crests.theaudiodb.com/images/media/team/badge/g89t751422030919.png" }, playedGames: 4, won: 4, draw: 0, lost: 0, points: 12, goalsFor: 11, goalsAgainst: 2, goalDifference: 9 },
    { position: 2, team: { id: 65, name: "Manchester City", crest: "https://crests.theaudiodb.com/images/media/team/badge/vwpvtr1422030730.png" }, playedGames: 4, won: 3, draw: 1, lost: 0, points: 10, goalsFor: 9, goalsAgainst: 3, goalDifference: 6 },
    { position: 3, team: { id: 5, name: "FC Bayern München", crest: "https://crests.theaudiodb.com/images/media/team/badge/qttrry1422030504.png" }, playedGames: 4, won: 3, draw: 0, lost: 1, points: 9, goalsFor: 10, goalsAgainst: 4, goalDifference: 6 },
    { position: 4, team: { id: 108, name: "Inter Milan", crest: "https://crests.theaudiodb.com/images/media/team/badge/1505372335.png" }, playedGames: 4, won: 2, draw: 1, lost: 1, points: 7, goalsFor: 6, goalsAgainst: 4, goalDifference: 2 }
  ],
  SA: [
    { position: 1, team: { id: 108, name: "Inter Milan", crest: "https://crests.theaudiodb.com/images/media/team/badge/1505372335.png" }, playedGames: 11, won: 8, draw: 2, lost: 1, points: 26, goalsFor: 22, goalsAgainst: 8, goalDifference: 14 },
    { position: 2, team: { id: 109, name: "Juventus FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/2522712217.png" }, playedGames: 11, won: 7, draw: 3, lost: 1, points: 24, goalsFor: 18, goalsAgainst: 6, goalDifference: 12 },
    { position: 3, team: { id: 113, name: "SSC Napoli", crest: "https://crests.theaudiodb.com/images/media/team/badge/pquqtx1422030784.png" }, playedGames: 11, won: 7, draw: 1, lost: 3, points: 22, goalsFor: 20, goalsAgainst: 12, goalDifference: 8 },
    { position: 4, team: { id: 98, name: "AC Milan", crest: "https://crests.theaudiodb.com/images/media/team/badge/7o970k1422030799.png" }, playedGames: 11, won: 6, draw: 2, lost: 3, points: 20, goalsFor: 17, goalsAgainst: 11, goalDifference: 6 }
  ],
  BL1: [
    { position: 1, team: { id: 5, name: "FC Bayern München", crest: "https://crests.theaudiodb.com/images/media/team/badge/qttrry1422030504.png" }, playedGames: 10, won: 8, draw: 1, lost: 1, points: 25, goalsFor: 29, goalsAgainst: 9, goalDifference: 20 },
    { position: 2, team: { id: 4, name: "Bayer 04 Leverkusen", crest: "https://crests.theaudiodb.com/images/media/team/badge/xtxyyw1422030533.png" }, playedGames: 10, won: 7, draw: 2, lost: 1, points: 23, goalsFor: 24, goalsAgainst: 11, goalDifference: 13 },
    { position: 3, team: { id: 3, name: "Borussia Dortmund", crest: "https://crests.theaudiodb.com/images/media/team/badge/919.png" }, playedGames: 10, won: 6, draw: 2, lost: 2, points: 20, goalsFor: 19, goalsAgainst: 12, goalDifference: 7 },
    { position: 4, team: { id: 40, name: "RB Leipzig", crest: "https://crests.theaudiodb.com/images/media/team/badge/8st7nt1551000851.png" }, playedGames: 10, won: 6, draw: 2, lost: 2, points: 20, goalsFor: 18, goalsAgainst: 10, goalDifference: 8 }
  ],
  FL1: [
    { position: 1, team: { id: 524, name: "Paris Saint-Germain FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/vrsrut1422031114.png" }, playedGames: 11, won: 9, draw: 2, lost: 0, points: 29, goalsFor: 31, goalsAgainst: 8, goalDifference: 23 },
    { position: 2, team: { id: 516, name: "Olympique de Marseille", crest: "https://crests.theaudiodb.com/images/media/team/badge/yxrtwu1422031086.png" }, playedGames: 11, won: 7, draw: 2, lost: 2, points: 23, goalsFor: 21, goalsAgainst: 12, goalDifference: 9 },
    { position: 3, team: { id: 548, name: "AS Monaco FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/tuxuvw1422031070.png" }, playedGames: 11, won: 7, draw: 1, lost: 3, points: 22, goalsFor: 18, goalsAgainst: 11, goalDifference: 7 },
    { position: 4, team: { id: 521, name: "LOSC Lille", crest: "https://crests.theaudiodb.com/images/media/team/badge/uqutry1422031045.png" }, playedGames: 11, won: 5, draw: 4, lost: 2, points: 19, goalsFor: 16, goalsAgainst: 10, goalDifference: 6 }
  ]
};

const LEAGUE_FALLBACK_SCORERS: Record<string, TopScorer[]> = {
  BSA: [
    { player: { id: 101, name: "Pedro", nationality: "Brasil" }, team: { id: 1, name: "Flamengo", crest: "https://crests.theaudiodb.com/images/media/team/badge/xqruws1422030999.png" }, goals: 11 },
    { player: { id: 102, name: "Hulk", nationality: "Brasil" }, team: { id: 5, name: "Atlético Mineiro", crest: "https://crests.theaudiodb.com/images/media/team/badge/9qpwxv1422031131.png" }, goals: 8 },
    { player: { id: 103, name: "Raphael Veiga", nationality: "Brasil" }, team: { id: 2, name: "Palmeiras", crest: "https://crests.theaudiodb.com/images/media/team/badge/uypytu1422031154.png" }, goals: 7 },
    { player: { id: 104, name: "Calleri", nationality: "Argentina" }, team: { id: 4, name: "São Paulo", crest: "https://crests.theaudiodb.com/images/media/team/badge/pwsurt1422031024.png" }, goals: 6 }
  ],
  PL: [
    { player: { id: 201, name: "Erling Haaland", nationality: "Norway" }, team: { id: 65, name: "Manchester City", crest: "https://crests.theaudiodb.com/images/media/team/badge/vwpvtr1422030730.png" }, goals: 14, assists: 2 },
    { player: { id: 202, name: "Mohamed Salah", nationality: "Egypt" }, team: { id: 64, name: "Liverpool FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/ykfqqv1469032733.png" }, goals: 10, assists: 6 },
    { player: { id: 203, name: "Bukayo Saka", nationality: "England" }, team: { id: 57, name: "Arsenal FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/vqupxq1422030616.png" }, goals: 8, assists: 7 },
    { player: { id: 204, name: "Cole Palmer", nationality: "England" }, team: { id: 61, name: "Chelsea FC", crest: "https://crests.theaudiodb.com/images/media/team/badge/tuxvwy1422030588.png" }, goals: 7, assists: 5 }
  ],
  PD: [
    { player: { id: 301, name: "Robert Lewandowski", nationality: "Poland" }, team: { id: 81, name: "FC Barcelona", crest: "https://crests.theaudiodb.com/images/media/team/badge/pzxqvv1431940176.png" }, goals: 12 },
    { player: { id: 302, name: "Kylian Mbappé", nationality: "France" }, team: { id: 86, name: "Real Madrid CF", crest: "https://crests.theaudiodb.com/images/media/team/badge/g89t751422030919.png" }, goals: 9, assists: 3 },
    { player: { id: 303, name: "Vinícius Júnior", nationality: "Brasil" }, team: { id: 86, name: "Real Madrid CF", crest: "https://crests.theaudiodb.com/images/media/team/badge/g89t751422030919.png" }, goals: 8, assists: 5 },
    { player: { id: 304, name: "Raphinha", nationality: "Brasil" }, team: { id: 81, name: "FC Barcelona", crest: "https://crests.theaudiodb.com/images/media/team/badge/pzxqvv1431940176.png" }, goals: 7, assists: 6 }
  ],
  CL: [
    { player: { id: 401, name: "Harry Kane", nationality: "England" }, team: { id: 5, name: "Bayern Munich", crest: "https://crests.theaudiodb.com/images/media/team/badge/qttrry1422030504.png" }, goals: 5 },
    { player: { id: 402, name: "Viktor Gyökeres", nationality: "Sweden" }, team: { id: 412, name: "Sporting CP", crest: "https://crests.theaudiodb.com/images/media/team/badge/1505372335.png" }, goals: 5 },
    { player: { id: 403, name: "Erling Haaland", nationality: "Norway" }, team: { id: 65, name: "Manchester City", crest: "https://crests.theaudiodb.com/images/media/team/badge/vwpvtr1422030730.png" }, goals: 4 }
  ],
  SA: [
    { player: { id: 501, name: "Lautaro Martínez", nationality: "Argentina" }, team: { id: 108, name: "Inter Milan", crest: "https://crests.theaudiodb.com/images/media/team/badge/1505372335.png" }, goals: 9 },
    { player: { id: 502, name: "Dušan Vlahović", nationality: "Serbia" }, team: { id: 109, name: "Juventus", crest: "https://crests.theaudiodb.com/images/media/team/badge/2522712217.png" }, goals: 8 }
  ],
  BL1: [
    { player: { id: 601, name: "Harry Kane", nationality: "England" }, team: { id: 5, name: "Bayern Munich", crest: "https://crests.theaudiodb.com/images/media/team/badge/qttrry1422030504.png" }, goals: 11 },
    { player: { id: 602, name: "Omar Marmoush", nationality: "Egypt" }, team: { id: 18, name: "Eintracht Frankfurt", crest: "https://crests.theaudiodb.com/images/media/team/badge/qttrry1422030504.png" }, goals: 10 }
  ],
  FL1: [
    { player: { id: 701, name: "Bradley Barcola", nationality: "France" }, team: { id: 524, name: "PSG", crest: "https://crests.theaudiodb.com/images/media/team/badge/vrsrut1422031114.png" }, goals: 8 },
    { player: { id: 702, name: "Jonathan David", nationality: "Canada" }, team: { id: 521, name: "Lille", crest: "https://crests.theaudiodb.com/images/media/team/badge/uqutry1422031045.png" }, goals: 7 }
  ]
};

export class FootballService {
  /**
   * Retrieves all matches (including both real API-proxied and server-side real-time simulated games)
   */
  static async getMatches(): Promise<Match[]> {
    try {
      const data = await fetchServer("/api/matches");
      if (data.success && Array.isArray(data.matches)) {
        return data.matches;
      }
      return [];
    } catch (error) {
      console.warn("Fallback to client simulation matches due to API failure:", error);
      // Extra client fallback so the site never exhibits blank panels
      return [];
    }
  }

  /**
   * Retrieves League/Competition standings. Safe proxy fallback pattern.
   * Codes: PL, CL, BSA, PD, SA, BL1, FL1
   */
  static async getStandings(competitionCode: string): Promise<StandingItem[]> {
    try {
      // Clean request mapping
      const code = competitionCode.toUpperCase();
      console.log(`Fetching standings for: ${code}`);

      // Try getting via proxy first
      const response = await fetchServer(`/api/football-proxy/competitions/${code}/standings`);
      if (response && response.standings && response.standings[0]) {
        const table = response.standings[0].table;
        if (Array.isArray(table)) {
          return table.map((item: any) => ({
            position: item.position,
            team: {
              id: item.team.id,
              name: item.team.name,
              crest: item.team.crest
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
        }
      }

      throw new Error("Invalid structures or restricted endpoint");
    } catch (err) {
      console.log(`[Standings Fallback] Service returned local simulation cache for ${competitionCode}`);
      return LEAGUE_FALLBACK_STANDINGS[competitionCode.toUpperCase()] || LEAGUE_FALLBACK_STANDINGS["BSA"];
    }
  }

  /**
   * Retrieves league top scorers. Safe proxy fallback pattern.
   */
  static async getTopScorers(competitionCode: string): Promise<TopScorer[]> {
    try {
      const code = competitionCode.toUpperCase();
      const response = await fetchServer(`/api/football-proxy/competitions/${code}/scorers`);
      if (response && Array.isArray(response.scorers)) {
        return response.scorers.map((item: any) => ({
          player: {
            id: item.player.id,
            name: item.player.name,
            nationality: item.player.nationality
          },
          team: {
            id: item.team.id,
            name: item.team.name,
            crest: item.team.crest
          },
          goals: item.goals,
          assists: item.assists
        }));
      }

      throw new Error("Invalid structure or restricted token permissions");
    } catch (err) {
      console.log(`[Scorers Fallback] Service returned local simulation cache for ${competitionCode}`);
      return LEAGUE_FALLBACK_SCORERS[competitionCode.toUpperCase()] || LEAGUE_FALLBACK_SCORERS["BSA"];
    }
  }

  /**
   * Manually sets a score (Admin only action)
   */
  static async setMatchScore(matchId: string, params: { home?: number; away?: number; minute?: number; status?: string }): Promise<boolean> {
    try {
      const data = await fetchServer(`/api/admin/matches/${matchId}/score`, {
        method: "POST",
        body: JSON.stringify(params)
      });
      return data.success;
    } catch {
      return false;
    }
  }

  /**
   * Adds custom match (Admin only action)
   */
  static async createMatch(params: { homeTeam: string; awayTeam: string; leagueName: string; leagueCode: string; oddsHome: number; oddsDraw: number; oddsAway: number }): Promise<any> {
    try {
      const data = await fetchServer("/api/admin/matches", {
        method: "POST",
        body: JSON.stringify(params)
      });
      return data.success ? data.match : null;
    } catch {
      return null;
    }
  }

  /**
   * Reset matches simulation
   */
  static async resetMatches(): Promise<boolean> {
    try {
      const data = await fetchServer("/api/admin/matches/reset", { method: "POST" });
      return data.success;
    } catch {
      return false;
    }
  }
}
