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

function newSeed(rareBoost: number) {
  const seed = Math.floor(Math.random() * 1_000_000);
  // A last digit of 9 means glowbloom, so a boost forces that digit.
  return Math.random() < rareBoost ? seed - (seed % 10) + 9 : seed;
}

export function useGarden() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const seeds = useMemo(() => parse(raw), [raw]);

  function plant(rareBoost = 0) {
    localStorage.setItem(KEY, JSON.stringify([...parse(read()), newSeed(rareBoost)]));
    window.dispatchEvent(new Event(EVENT));
  }

  return { seeds, plant };
}