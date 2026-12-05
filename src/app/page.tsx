"use client";

import { useEffect, useState } from "react";
import Mystery from "@/components/Mystery";
import Plant from "@/components/Plant";
import { useGarden } from "@/lib/useGarden";
import { clearTimer, startTimer, useTimer } from "@/lib/useTimer";

const SESSIONS = [
  { minutes: 25, rareBoost: 0 }, // 10% glowbloom
  { minutes: 50, rareBoost: 0.2 }, // 28% glowbloom
];

// While developing, one "minute" lasts 0.4 seconds (10s and 20s sessions).
const SECONDS_PER_MINUTE = process.env.NODE_ENV === "development" ? 0.4 : 60;

export default function Home() {
  const { seeds, plant } = useGarden();
  const timer = useTimer();
  const [choice, setChoice] = useState(SESSIONS[0]);
  const [now, setNow] = useState(0);
  const session = SESSIONS.find((s) => s.minutes === timer?.minutes) ?? choice;
  const total = session.minutes * SECONDS_PER_MINUTE;
  const left = timer ? Math.min(total, Math.max(0, Math.ceil((timer.endsAt - now) / 1000))) : total;

  useEffect(() => {
    if (!timer) return;
    // Compare with the clock, so refreshes and background tabs stay accurate.
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= timer.endsAt) {
        clearInterval(id);
        if (clearTimer()) plant(session.rareBoost);
      }
    }, 250);
    return () => clearInterval(id);
  }, [timer, plant, session]);

  function toggle() {
    if (timer) {
      clearTimer();
      return;
    }
    const time = Date.now();
    setNow(time);
    startTimer({ minutes: choice.minutes, endsAt: time + total * 1000 });
  }

  const minutes = String(Math.floor(left / 60)).padStart(2, "0");
  const secs = String(left % 60).padStart(2, "0");

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-sky-50 p-8 text-slate-800">
      <h1 className="text-3xl font-bold">Brain Garden</h1>
      <div className="flex gap-2">
        {SESSIONS.map((s) => (
          <button
            key={s.minutes}
            onClick={() => setChoice(s)}
            disabled={timer !== null}
            aria-pressed={session === s}
            className="rounded-full border border-green-700 px-4 py-1 aria-pressed:bg-green-700 aria-pressed:text-white disabled:opacity-50"
          >
            {s.minutes} min
          </button>
        ))}
      </div>
      <p className="font-mono text-6xl">
        {minutes}:{secs}
      </p>
      <button
        onClick={toggle}
        className="rounded-full bg-green-700 px-6 py-2 text-white hover:bg-green-800"
      >
        {timer ? "Give up" : "Start focusing"}
      </button>
      <p>Plants grown: {seeds.length}</p>
      <Mystery flowers={seeds.length} />
      <div className="flex flex-wrap items-end justify-center gap-2">
        {seeds.map((seed, i) => (
          <Plant key={i} seed={seed} />
        ))}
      </div>
    </main>
  );
}