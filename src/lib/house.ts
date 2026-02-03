import type { Shot, StonePosition, TeamSide } from "@/lib/types";

export type HouseStone = {
  stone: number;
  team: TeamSide;
  position: StonePosition;
};

export type StoneMove = {
  stone: number;
  /** null means the stone was removed from play (taken out). */
  position: StonePosition | null;
};

export function teamForStone(stone: number, firstThrowTeam: TeamSide): TeamSide {
  const isOdd = stone % 2 === 1;
  if (firstThrowTeam === "A") return isOdd ? "A" : "B";
  return isOdd ? "B" : "A";
}

/**
 * Compute house state after applying shots for an end.
 * Applies each shot's own resting position (if present) and then any moves.
 */
export function computeHouseAfter(
  shotsInEnd: Shot[],
  upToStoneExclusive: number,
  firstThrowTeam: TeamSide,
): HouseStone[] {
  const byStone = new Map<number, HouseStone>();

  const ordered = [...shotsInEnd]
    .filter((s) => s.stone < upToStoneExclusive)
    .sort((a, b) => a.stone - b.stone);

  for (const shot of ordered) {
    if (shot.position) {
      byStone.set(shot.stone, {
        stone: shot.stone,
        team: teamForStone(shot.stone, firstThrowTeam),
        position: shot.position,
      });
    }

    const moves = Array.isArray(shot.moves) ? (shot.moves as StoneMove[]) : [];
    for (const mv of moves) {
      if (!mv || typeof mv.stone !== "number") continue;
      if (mv.position === null) {
        byStone.delete(mv.stone);
        continue;
      }
      byStone.set(mv.stone, {
        stone: mv.stone,
        team: teamForStone(mv.stone, firstThrowTeam),
        position: mv.position,
      });
    }
  }

  return [...byStone.values()].sort((a, b) => a.stone - b.stone);
}

export function applyMoves(
  stones: HouseStone[],
  moves: StoneMove[],
  firstThrowTeam: TeamSide,
): HouseStone[] {
  const byStone = new Map<number, HouseStone>(stones.map((s) => [s.stone, s]));
  for (const mv of moves) {
    if (mv.position === null) {
      byStone.delete(mv.stone);
      continue;
    }
    byStone.set(mv.stone, {
      stone: mv.stone,
      team: teamForStone(mv.stone, firstThrowTeam),
      position: mv.position,
    });
  }
  return [...byStone.values()].sort((a, b) => a.stone - b.stone);
}
