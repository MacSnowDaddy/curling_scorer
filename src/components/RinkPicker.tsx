"use client";

import { clamp } from "@/lib/invariants";
import type { StonePosition } from "@/lib/types";

type Props = {
  value: StonePosition | null;
  onChange: (next: StonePosition) => void;
};

/**
 * Very simple house picker:
 * - Click to set the final resting position.
 * - Coordinates normalized to [-1, 1].
 */
export function RinkPicker({ value, onChange }: Props) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
      <div className="mb-2 text-xs font-medium text-neutral-700">止まった位置（クリックで記録）</div>
      <svg
        viewBox="0 0 200 200"
        className="h-64 w-full max-w-md cursor-crosshair rounded-lg bg-white"
        onClick={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width; // 0..1
          const py = (e.clientY - rect.top) / rect.height; // 0..1
          const x = clamp(px * 2 - 1, -1, 1);
          const y = clamp(py * 2 - 1, -1, 1);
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

        {/* Selected stone */}
        {value ? (
          <circle
            cx={(value.x + 1) * 100}
            cy={(value.y + 1) * 100}
            r="6"
            fill="#111827"
            opacity="0.9"
          />
        ) : null}
      </svg>
      <div className="mt-2 text-xs text-neutral-600">
        {value ? `x=${value.x.toFixed(2)}, y=${value.y.toFixed(2)}` : "未記録"}
      </div>
    </div>
  );
}
