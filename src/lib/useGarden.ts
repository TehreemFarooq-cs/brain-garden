import { useMemo, useSyncExternalStore } from "react";

const KEY = "brain-garden:seeds";
const EVENT = "brain-garden:change";

function read() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): number[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useGarden() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const seeds = useMemo(() => parse(raw), [raw]);

  function plant() {
    const seed = Math.floor(Math.random() * 1_000_000);
    localStorage.setItem(KEY, JSON.stringify([...parse(read()), seed]));
    window.dispatchEvent(new Event(EVENT));
  }

  return { seeds, plant };
}