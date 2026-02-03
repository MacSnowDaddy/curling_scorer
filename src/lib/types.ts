export type TeamSide = "A" | "B";

export type StonePosition = {
  /** Rink/house local coordinates normalized to [-1, 1] range for both axes */
  x: number;
  y: number;
};

export type Shot = {
  id: string;
  matchId: string;
  end: number; // 1-based
  stone: number; // 1-16 (typical), but not enforced
  team: TeamSide;
  position: StonePosition | null;
  /** Stones moved/removed by this shot (manual input to represent collisions). */
  moves?: Array<{ stone: number; position: StonePosition | null }>;
  note: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type EndScore = {
  end: number; // 1-based
  teamA: number;
  teamB: number;
};

export type Match = {
  id: string;
  teamAName: string;
  teamBName: string;
  venue: string;
  sheet: string;
  /** Which team throws the 1st stone of each end (stone=1). */
  firstThrowTeam: TeamSide;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  ends: EndScore[]; // may be shorter than total ends
};

export type AppDataV1 = {
  version: 1;
  matches: Match[];
  shots: Shot[];
};
