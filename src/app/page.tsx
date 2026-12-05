"use client";

import { useEffect, useState } from "react";
import Mystery from "@/components/Mystery";
import Plant from "@/components/Plant";
import { useGarden } from "@/lib/useGarden";

const SESSIONS = [
  { minutes: 25, rareBoost: 0 }, // 10% glowbloom
  { minutes: 50, rareBoost: 0.2 }, // 28% glowbloom
];

// While developing, one "minute" lasts 0.4 seconds (10s and 20s sessions).
const SECONDS_PER_MINUTE = process.env.NODE_ENV === "development" ? 0.4 : 60;

export default function Home() {
  const { seeds, plant } = useGarden();
  const [session, setSession] = useState(SESSIONS[0]);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const total = session.minutes * SECONDS_PER_MINUTE;
  const shownLeft = left ?? total;

  useEffect(() => {
    if (endsAt === null) return;
    // Compare with the clock, so a throttled background tab stays accurate.
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        plant(session.rareBoost);
        setEndsAt(null);
        setLeft(null);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, plant, session]);

  function toggle() {
    setLeft(null);
    setEndsAt(endsAt === null ? Date.now() + total * 1000 : null);
  }

  const minutes = String(Math.floor(shownLeft / 60)).padStart(2, "0");
  const secs = String(shownLeft % 60).padStart(2, "0");

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-sky-50 p-8 text-slate-800">
      <h1 className="text-3xl font-bold">Brain Garden</h1>
      <div className="flex gap-2">
        {SESSIONS.map((s) => (
          <button
            key={s.minutes}
            onClick={() => setSession(s)}
            disabled={endsAt !== null}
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
        {endsAt === null ? "Start focusing" : "Give up"}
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