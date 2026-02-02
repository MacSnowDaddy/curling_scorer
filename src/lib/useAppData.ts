"use client";

import type { AppDataV1 } from "@/lib/types";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  getAppDataServerSnapshot,
  getAppDataSnapshot,
  replaceAppData,
  subscribeAppData,
  updateAppData,
} from "@/lib/appDataStore";

export type AppDataStore = {
  data: AppDataV1;
  setData: (updater: (current: AppDataV1) => AppDataV1) => void;
  replaceData: (next: AppDataV1) => void;
};

export function useAppData(): AppDataStore {
  const data = useSyncExternalStore(subscribeAppData, getAppDataSnapshot, getAppDataServerSnapshot);

  const setData = useCallback((updater: (current: AppDataV1) => AppDataV1) => {
    updateAppData(updater);
  }, []);

  const replaceData = useCallback((next: AppDataV1) => {
    replaceAppData(next);
  }, []);

  return useMemo(
    () => ({
      data,
      setData,
      replaceData,
    }),
    [data, replaceData, setData],
  );
}
