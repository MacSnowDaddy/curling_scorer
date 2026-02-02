import type { AppDataV1 } from "@/lib/types";
import { loadAppData, saveAppData, STORAGE_KEY } from "@/lib/storage";

type Listener = () => void;

const listeners = new Set<Listener>();

let cachedRaw: string | null | undefined;
let cachedData: AppDataV1 | undefined;

function notify() {
  for (const listener of listeners) listener();
}

export function getAppDataSnapshot(): AppDataV1 {
  if (typeof window === "undefined") return getAppDataServerSnapshot();

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw && cachedData) return cachedData;

  const data = loadAppData();
  cachedRaw = raw;
  cachedData = data;
  return data;
}

export function getAppDataServerSnapshot(): AppDataV1 {
  return { version: 1, matches: [], shots: [] };
}

export function subscribeAppData(listener: Listener): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateAppData(updater: (current: AppDataV1) => AppDataV1): void {
  const current = getAppDataSnapshot();
  const next = updater(current);
  saveAppData(next);

  // Keep snapshot stable for subsequent reads.
  cachedData = next;
  cachedRaw = window.localStorage.getItem(STORAGE_KEY);
  notify();
}

export function replaceAppData(next: AppDataV1): void {
  saveAppData(next);

  cachedData = next;
  cachedRaw = typeof window === "undefined" ? null : window.localStorage.getItem(STORAGE_KEY);
  notify();
}
