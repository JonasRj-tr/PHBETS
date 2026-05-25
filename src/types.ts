export interface Competition {
  id: number;
  name: string;
  code: string;
  emblem: string;
}

export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

export interface MatchScore {
  fullTime: {
    home: number | null;
    away: number | null;
  };
  halfTime?: {
    home: number | null;
    away: number | null;
  };
}

export interface MatchStats {
  possession: [number, number];
  shots: [number, number];
  fouls: [number, number];
  corners: [number, number];
  yellowCards: [number, number];
}

export interface MatchOdds {
  home: number;
  draw: number;
  away: number;
}

export interface Match {
  id: string; // "sim-X" or official football data ID
  competition: Competition;
  homeTeam: Team;
  awayTeam: Team;
  score: MatchScore;
  status: "LIVE" | "TIMED" | "FINISHED" | "SCHEDULED" | "IN_PLAY" | "PAUSED";
  minute?: number;
  stats?: MatchStats;
  odds?: MatchOdds;
  date: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  balance: number;
  role: "admin" | "user";
  favorites: string[];
  createdAt: string;
}

export interface Bet {
  id: string;
  userId: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  betType: "home" | "draw" | "away";
  amount: number;
  odds: number;
  potentialPayout: number;
  status: "pending" | "won" | "lost";
  scoreAtPlacing?: string;
  createdAt: string;
}

export interface StandingItem {
  position: number;
  team: {
    id: number;
    name: string;
    crest: string;
  };
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface TopScorer {
  player: {
    id: number;
    name: string;
    nationality: string;
  };
  team: {
    id: number;
    name: string;
    crest: string;
  };
  goals: number;
  assists?: number;
}

export interface SiteNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "win" | "lost" | "promo";
  read: boolean;
  createdAt: string;
}
