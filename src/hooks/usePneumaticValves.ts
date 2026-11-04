import { useCallback, useEffect, useState } from "react";
import type { PneumaticValve } from "../types/pneumatic";

const STORAGE_KEY = "pneumatic-valves";

function load(): PneumaticValve[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function usePneumaticValves() {
  const [valves, setValves] = useState<PneumaticValve[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(valves));
  }, [valves]);

  const addValve = useCallback((valve: Omit<PneumaticValve, "id">) => {
    const id =
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    setValves((prev) => [...prev, { ...valve, id }]);
  }, []);

  const removeValve = useCallback((id: string) => {
    setValves((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const updateValve = useCallback(
    (id: string, valve: Omit<PneumaticValve, "id">) => {
      setValves((prev) => prev.map((v) => (v.id === id ? { ...valve, id } : v)));
    },
    [],
  );

  return { valves, addValve, updateValve, removeValve };
}
