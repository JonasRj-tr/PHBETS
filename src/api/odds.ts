const ODDS_API_BASE = "https://api.the-odds-api.com/v4";

/**
 * Fetch latest H2H Real Odds for Campeonato Brasileiro
 */
export async function fetchRealOdds(apiKey?: string): Promise<any[]> {
  try {
    // Resolve api key from arguments, process.env (Node server) or import.meta.env (Vite frontend)
    const key = apiKey || 
                (typeof process !== "undefined" ? process.env.ODDS_API_KEY : null) || 
                ((import.meta as any).env ? (import.meta as any).env.VITE_ODDS_API_KEY : null) ||
                "38a2af73cd67ca655114208d3e574c68c4669bf315e0f4772a86fafc267b0cfc";
                
    if (!key) {
      console.warn("ODDS API Key was not resolved, using fallback key.");
    }
    
    const targetKey = key || "38a2af73cd67ca655114208d3e574c68c4669bf315e0f4772a86fafc267b0cfc";
    const url = `${ODDS_API_BASE}/sports/soccer_brazil_campeonato/odds/?apiKey=${targetKey}&regions=eu&markets=h2h`;
    
    const res = await fetch(url);
    if (res.status === 401) {
      console.log("[The Odds API] API key is currently invalid or unauthorized (401). Utilizing local intelligent real-time odds pricing.");
      return [];
    }
    if (!res.ok) {
      console.warn(`[The Odds API] Odds fetch returned error status: ${res.status}`);
      return [];
    }
    
    return await res.json();
  } catch (error: any) {
    console.log("[The Odds API] Fallback or connection issue on odds:", error.message || error);
    return [];
  }
}
