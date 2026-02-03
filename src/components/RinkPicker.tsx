"use client";

import { clamp } from "@/lib/invariants";
import type { StonePosition, TeamSide } from "@/lib/types";

type Props = {
  value: StonePosition | null;
  onChange: (next: StonePosition) => void;
  team?: TeamSide;
  stones?: Array<{ position: StonePosition; team: TeamSide; stone?: number }>;
  onPickStone?: (stone: number) => void;
};

/**
 * Very simple house picker:
 * - Click to set the final resting position.
 * - Coordinates normalized to [-1, 1].
 */
export function RinkPicker({ value, onChange, team, stones, onPickStone }: Props) {
  const fill = teamColorFill(team);
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
      <div className="mb-2 text-xs font-medium text-neutral-700">止まった位置（クリックで記録）</div>
      <svg
        viewBox="0 0 200 200"
        className="h-64 w-full max-w-md cursor-crosshair rounded-lg bg-white"
        onClick={(e) => {
          const svg = e.currentTarget as SVGSVGElement;
          const pt = svg.createSVGPoint();
          pt.x = e.clientX;
          pt.y = e.clientY;

          const ctm = svg.getScreenCTM();
          if (!ctm) return;
          const loc = pt.matrixTransform(ctm.inverse());

          // Convert viewBox space (0..200) into normalized [-1, 1]
          const px = clamp(loc.x / 200, 0, 1);
          const py = clamp(loc.y / 200, 0, 1);
          const x = clamp(px * 2 - 1, -1, 1);
          const y = clamp(py * 2 - 1, -1, 1);

          const hit = hitTestStone({ x, y }, stones);
          if (hit !== null) {
            onPickStone?.(hit);
            return;
          }

          onChange({ x, y });
        }}
      >
        {/* House rings */}
        <rect x="0" y="0" width="200" height="200" fill="#ffffff" />
        <circle cx="100" cy="100" r="78" fill="#1d4ed8" opacity="0.08" />
        <circle cx="100" cy="100" r="58" fill="#2563eb" opacity="0.10" />
        <circle cx="100" cy="100" r="38" fill="#ef4444" opacity="0.10" />
        <circle cx="100" cy="100" r="18" fill="#f97316" opacity="0.12" />
        <circle cx="100" cy="100" r="4" fill="#111827" opacity="0.8" />

        {/* Center lines */}
        <line x1="100" y1="0" x2="100" y2="200" stroke="#e5e7eb" />
        <line x1="0" y1="100" x2="200" y2="100" stroke="#e5e7eb" />

        {/* Saved stones */}
        {stones
          ? stones.map((s, idx) => (
              <circle
                key={`${s.stone ?? "x"}-${idx}`}
                cx={(s.position.x + 1) * 100}
                cy={(s.position.y + 1) * 100}
                r="5"
                fill={teamColorFill(s.team)}
                opacity="0.9"
                stroke="#ffffff"
                strokeWidth="2"
              />
            ))
          : null}

        {/* Selected stone */}
        {value ? (
          <circle
            cx={(value.x + 1) * 100}
            cy={(value.y + 1) * 100}
            r="6"
            fill={fill}
            opacity="0.9"
            stroke="#111827"
            strokeWidth="1.5"
          />
        ) : null}
      </svg>
      <div className="mt-2 text-xs text-neutral-600">
        {value ? `x=${value.x.toFixed(2)}, y=${value.y.toFixed(2)}` : "未記録"}
      </div>
    </div>
  );
}

function teamColorFill(team: TeamSide | undefined): string {
  if (team === "A") return "#dc2626"; // red-600
  if (team === "B") return "#facc15"; // yellow-400
  return "#111827"; // neutral-900
}

function hitTestStone(
  p: StonePosition,
  stones: Array<{ position: StonePosition; stone?: number }> | undefined,
): number | null {
  if (!stones || stones.length === 0) return null;

  // Threshold in normalized coordinate space; tuned for the 200x200 view.
  const threshold = 0.08;
  let best: { d2: number; stone: number } | null = null;

  for (const s of stones) {
    if (!s.position || typeof s.stone !== "number") continue;
    const dx = p.x - s.position.x;
    const dy = p.y - s.position.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > threshold * threshold) continue;
    if (!best || d2 < best.d2) best = { d2, stone: s.stone };
  }

  return best ? best.stone : null;
}
