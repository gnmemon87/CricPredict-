export interface Player {
  id: string;
  name: string;
  country: string;
  role: 'Batter' | 'Bowler' | 'All-Rounder' | 'Wicketkeeper';
  price: number; // in credits, e.g. 8.5 to 11.0
  team: string; // e.g. IND, AUS, ENG
  stats: {
    matches: number;
    runs: number;
    avg: number;
    sr: number;
    wickets: number;
    econ: number;
    fifties: number;
    catches: number;
  };
  bio: string;
}

export interface BallOutcome {
  runs: number;
  isWicket: boolean;
  wicketType?: 'bowled' | 'caught' | 'lbw' | 'run out';
  isExtra: boolean;
  extraType?: 'wide' | 'no ball';
}

export interface CommentaryItem {
  id: string;
  over: number;
  ball: number;
  runs: number;
  event: 'dot' | 'run' | 'four' | 'six' | 'wicket' | 'extra';
  description: string;
  timestamp: string;
}

export interface Match {
  id: string;
  teamA: {
    name: string;
    short: string;
    logo: string;
  };
  teamB: {
    name: string;
    short: string;
    logo: string;
  };
  teamAScore: {
    runs: number;
    wickets: number;
    overs: number;
  };
  teamBScore: {
    runs: number;
    wickets: number;
    overs: number;
  };
  target?: number;
  status: 'upcoming' | 'live' | 'completed';
  currentInnings: 1 | 2;
  battingTeam: 'teamA' | 'teamB';
  statusText: string;
  currentBatsman1: { name: string; runs: number; balls: number; fours: number; sixes: number };
  currentBatsman2: { name: string; runs: number; balls: number; fours: number; sixes: number };
  currentBowler: { name: string; overs: number; maidens: number; runs: number; wickets: number };
  recentBalls: string[]; // e.g. ["1", "4", "W", "0", "6", "Wd"]
  commentary: CommentaryItem[];
}

export interface FantasyTeam {
  playerIds: string[];
  captainId: string;
  viceCaptainId: string;
  savedAt: string;
}

export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: string;
  isAI: boolean;
  teamBadge?: string;
  personality?: string;
}

export interface LeaderboardEntry {
  id: string;
  managerName: string;
  teamName: string;
  points: number;
  rank: number;
  isUser: boolean;
  playerIds: string[];
}

export interface NotificationSettings {
  allMatches: boolean;
  wickets: boolean;
  boundaries: boolean;
  milestones: boolean;
}

export interface AppNotification {
  id: string;
  matchId: string;
  title: string;
  message: string;
  type: 'wicket' | 'boundary' | 'milestone' | 'info';
  timestamp: string;
  read: boolean;
}
