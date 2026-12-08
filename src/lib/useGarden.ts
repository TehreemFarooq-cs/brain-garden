import { useMemo, useSyncExternalStore } from "react";

export const SLOTS = 8;
export const MAX_STAGE = 3;

export type GardenPlant = { seed: number; stage: number };
export type Garden = {
  season: number;
  plants: GardenPlant[];
  total: number; // sessions finished across all seasons
  album: { season: number; plants: GardenPlant[] }[];
};

const KEY = "brain-garden:garden";
const OLD_KEY = "brain-garden:seeds";
const EVENT = "brain-garden:change";
const EMPTY: Garden = { season: 1, plants: [], total: 0, album: [] };

function isPlant(p: unknown): p is GardenPlant {
  const v = p as GardenPlant | null;
  return typeof v?.seed === "number" && typeof v?.stage === "number";
}

function parseOldSeeds(raw: string | null): number[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

// Returns the same string for the same stored data, which useSyncExternalStore needs.
function read(): string {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return raw;
    // Move the old flat list of plants into the album as a finished garden.
    const old = parseOldSeeds(localStorage.getItem(OLD_KEY));
    if (old.length > 0) {
      const plants = old.map((seed) => ({ seed, stage: MAX_STAGE }));
      return JSON.stringify({ season: 1, plants: [], total: old.length, album: [{ season: 0, plants }] });
    }
  } catch {
    // Storage can be blocked; fall through to an empty garden.
  }
  return "";
}

function parse(raw: string): Garden {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw);
    if (!v || !Array.isArray(v.plants)) return EMPTY;
    return {
      season: typeof v.season === "number" ? v.season : 1,
      plants: v.plants.filter(isPlant).slice(0, SLOTS),
      total: typeof v.total === "number" ? v.total : 0,
      album: Array.isArray(v.album)
        ? v.album.filter((a: { plants?: unknown }) => Array.isArray(a?.plants))
        : [],
    };
  } catch {
    return EMPTY;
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

function write(garden: Garden) {
  localStorage.setItem(KEY, JSON.stringify(garden));
  window.dispatchEvent(new Event(EVENT));
}

function newSeed(rareBoost: number) {
  const seed = Math.floor(Math.random() * 1_000_000);
  // A last digit of 9 means glowbloom, so a boost forces that digit.
  return Math.random() < rareBoost ? seed - (seed % 10) + 9 : seed;
}

export function isComplete(garden: Garden) {
  return garden.plants.length === SLOTS && garden.plants.every((p) => p.stage === MAX_STAGE);
}

// Each stage finishes the current plant first, then starts the next one.
export function grow(stages: number, rareBoost: number) {
  const garden = parse(read());
  const plants = garden.plants.map((p) => ({ ...p }));
  for (let i = 0; i < stages; i++) {
    const last = plants[plants.length - 1];
    if (last && last.stage < MAX_STAGE) last.stage += 1;
    else if (plants.length < SLOTS) plants.push({ seed: newSeed(rareBoost), stage: 1 });
    else break;
  }
  write({ ...garden, plants, total: garden.total + 1 });
}

// Saves the finished garden to the album and starts with empty soil.
export function newSeason() {
  const garden = parse(read());
  if (!isComplete(garden)) return;
  write({
    season: garden.season + 1,
    plants: [],
    total: garden.total,
    album: [...garden.album, { season: garden.season, plants: garden.plants }],
  });
}

export function useGarden() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(raw), [raw]);
}