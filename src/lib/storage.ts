import type { AppDataV1 } from "@/lib/types";

export const STORAGE_KEY = "curling_scorer_app_data_v1";

const emptyData: AppDataV1 = {
  version: 1,
  matches: [],
  shots: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadAppData(): AppDataV1 {
  if (typeof window === "undefined") return emptyData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return emptyData;
    if (parsed.version !== 1) return emptyData;
    const matches = Array.isArray(parsed.matches) ? (parsed.matches as unknown[]) : [];
    const shots = Array.isArray(parsed.shots) ? (parsed.shots as unknown[]) : [];
    return {
      version: 1,
      matches: matches as AppDataV1["matches"],
      shots: shots as AppDataV1["shots"],
    };
  } catch {
    return emptyData;
  }
}

export function saveAppData(data: AppDataV1): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearAppData(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
