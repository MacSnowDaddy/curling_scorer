import type { TeamSide } from "@/lib/types";

type Props = {
  team: TeamSide;
  size?: "sm" | "md";
  className?: string;
};

export function StoneDot({ team, size = "md", className }: Props) {
  const dims = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  const fill = team === "A" ? "bg-red-600" : "bg-yellow-400";
  const ring = team === "A" ? "ring-red-700/40" : "ring-yellow-600/40";

  return (
    <span
      className={`inline-block ${dims} rounded-full ${fill} ring-2 ${ring} shadow-sm ${className ?? ""}`}
      aria-label={team === "A" ? "Team A stone" : "Team B stone"}
    />
  );
}
