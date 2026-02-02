import type { EndScore, Match, TeamSide } from "@/lib/types";

export function totalScore(ends: EndScore[]): { teamA: number; teamB: number } {
  return ends.reduce(
    (acc, e) => ({ teamA: acc.teamA + (Number(e.teamA) || 0), teamB: acc.teamB + (Number(e.teamB) || 0) }),
    { teamA: 0, teamB: 0 },
  );
}

export function matchDisplayTitle(match: Match): string {
  const a = match.teamAName?.trim() || "Team A";
  const b = match.teamBName?.trim() || "Team B";
  return `${a} vs ${b}`;
}

export function labelTeam(side: TeamSide, match: Match): string {
  return side === "A" ? match.teamAName || "Team A" : match.teamBName || "Team B";
}
