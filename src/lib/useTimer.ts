import { useMemo, useSyncExternalStore } from "react";

const KEY = "brain-garden:timer";
const EVENT = "brain-garden:timer-change";

export type Timer = { minutes: number; endsAt: number };

function read() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): Timer | null {
  try {
    const value = JSON.parse(raw);
    return typeof value?.minutes === "number" && typeof value?.endsAt === "number" ? value : null;
  } catch {
    return null;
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

export function startTimer(timer: Timer) {
  localStorage.setItem(KEY, JSON.stringify(timer));
  window.dispatchEvent(new Event(EVENT));
}

// Returns false if no timer was left, so two open tabs can't both claim a plant.
export function clearTimer() {
  const existed = read() !== "";
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
  return existed;
}

export function useTimer() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(raw), [raw]);
}