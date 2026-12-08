"use client";

import { useEffect, useState } from "react";
import GardenScene from "@/components/GardenScene";
import Mystery from "@/components/Mystery";
import { MAX_STAGE, SLOTS, grow, isComplete, newSeason, useGarden } from "@/lib/useGarden";
import { clearTimer, startTimer, useTimer } from "@/lib/useTimer";

const SESSIONS = [
  { minutes: 25, stages: 1, rareBoost: 0 }, // 10% glowbloom
  { minutes: 50, stages: 2, rareBoost: 0.2 }, // two growth stages, 28% glowbloom
];

// While developing, one "minute" lasts 0.4 seconds (10s and 20s sessions).
const SECONDS_PER_MINUTE = process.env.NODE_ENV === "development" ? 0.4 : 60;

export default function Home() {
  const garden = useGarden();
  const timer = useTimer();
  const [choice, setChoice] = useState(SESSIONS[0]);
  const [now, setNow] = useState(0);
  const session = SESSIONS.find((s) => s.minutes === timer?.minutes) ?? choice;
  const total = session.minutes * SECONDS_PER_MINUTE;
  const left = timer ? Math.min(total, Math.max(0, Math.ceil((timer.endsAt - now) / 1000))) : total;
  const complete = isComplete(garden);
  const stagesDone = garden.plants.reduce((sum, p) => sum + p.stage, 0);

  useEffect(() => {
    if (!timer) return;
    // Compare with the clock, so refreshes and background tabs stay accurate.
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= timer.endsAt) {
        clearInterval(id);
        if (clearTimer()) grow(session.stages, session.rareBoost);
      }
    }, 250);
    return () => clearInterval(id);
  }, [timer, session]);

  function toggle() {
    if (timer) {
      clearTimer();
      return;
    }
    if (complete) {
      newSeason();
      return;
    }
    const time = Date.now();
    setNow(time);
    startTimer({ minutes: choice.minutes, endsAt: time + total * 1000 });
  }

  const minutes = String(Math.floor(left / 60)).padStart(2, "0");
  const secs = String(left % 60).padStart(2, "0");
  const progress = 1 - left / total;
  const ring = 2 * Math.PI * 130;

  return (
    <main className="min-h-screen bg-[#1e3556] text-[#fff8e8]">
      <section className="relative flex h-svh min-h-[580px] flex-col items-center gap-4 overflow-hidden px-4 py-6">
        <GardenScene plants={garden.plants} />
        <div className="relative flex w-full flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-extrabold">Brain Garden</h1>
          <p className="rounded-full bg-[#1e3556]/60 px-4 py-1 text-sm font-bold">
            {complete ? "Season complete!" : `Season ${garden.season} · ${stagesDone} of ${SLOTS * MAX_STAGE}`}
            {garden.album.length > 0 && ` · Album: ${garden.album.length}`}
          </p>
        </div>
        <div className="relative flex gap-2">
          {SESSIONS.map((s) => (
            <button
              key={s.minutes}
              onClick={() => setChoice(s)}
              disabled={timer !== null}
              aria-pressed={session === s}
              className="rounded-full bg-[#fff8e8] px-5 py-2 font-bold text-[#1e3556] aria-pressed:bg-[#ffd27a] disabled:opacity-60"
            >
              {s.minutes} min
            </button>
          ))}
        </div>
        <div className="relative h-64 w-64">
          <svg viewBox="0 0 280 280" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="140" cy="140" r="130" fill="#1e3556" stroke="#fff8e8" strokeOpacity="0.25" strokeWidth="12" />
            <circle
              cx="140"
              cy="140"
              r="130"
              fill="none"
              stroke="#ffd27a"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ring}
              strokeDashoffset={ring * (1 - progress)}
            />
          </svg>
          <p className="absolute inset-0 flex items-center justify-center text-6xl font-extrabold tabular-nums">
            {minutes}:{secs}
          </p>
        </div>
        <button
          onClick={toggle}
          className="relative rounded-full bg-[#ffd27a] px-10 py-4 text-lg font-extrabold text-[#1e3556] shadow-lg hover:brightness-105"
        >
          {timer ? "Give up" : complete ? "Start a new season" : "Start focusing"}
        </button>
      </section>
      <section className="flex flex-col items-center gap-6 px-4 py-10 text-slate-800">
        <Mystery flowers={garden.total} />
      </section>
    </main>
  );
}