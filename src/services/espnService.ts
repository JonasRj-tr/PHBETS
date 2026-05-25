import { fetchServer } from "./api";
import { Match } from "../types";

export interface ESPNArticle {
  title: string;
  description: string;
  image: string;
  url: string;
  publishedAt: string;
}

export class ESPNService {
  /**
   * Fetches real-time sports matches (merged client + ESPN scoreboard feeds) from server.
   * Updates occur automatically with 30-seconds smart caching on Node.js to preserve system velocity.
   */
  static async getMatches(sport: string = "all", league: string = "all"): Promise<Match[]> {
    try {
      const response = await fetchServer(`/api/matches?sport=${sport}&league=${league}`);
      if (response && Array.isArray(response.matches)) {
        return response.matches;
      }
      return [];
    } catch (error) {
      console.error("[ESPNService] getMatches failed, returning empty list:", error);
      return [];
    }
  }

  /**
   * Fetches the latest ESPN sports news articles formatted nicely for betting dashboard layout.
   */
  static async getNews(sport: string = "soccer", league: string = "bra.1"): Promise<ESPNArticle[]> {
    try {
      const response = await fetchServer(`/api/espn/news?sport=${sport}&league=${league}`);
      if (response && Array.isArray(response.articles)) {
        return response.articles;
      }
      return [];
    } catch (error) {
      console.error("[ESPNService] getNews failed:", error);
      return [];
    }
  }

  /**
   * Handles dynamic tournament standings fetch.
   */
  static async getStandings(leagueCode: string): Promise<any> {
    try {
      const response = await fetchServer(`/api/espn/standings?league=${leagueCode}`);
      if (response && response.success) {
        return response.original;
      }
      return null;
    } catch (error) {
      console.error("[ESPNService] getStandings failed:", error);
      return null;
    }
  }
}
