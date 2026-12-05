"use client";

import { useEffect, useState } from "react";
import Mystery from "@/components/Mystery";
import Plant from "@/components/Plant";
import { useGarden } from "@/lib/useGarden";

// 10 seconds while developing, 25 minutes in production.
const SESSION_SECONDS = process.env.NODE_ENV === "development" ? 10 : 25 * 60;

export default function Home() {
  const { seeds, plant } = useGarden();
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(SESSION_SECONDS);

  useEffect(() => {
    if (endsAt === null) return;
    // Compare with the clock, so a throttled background tab stays accurate.
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        plant();
        setEndsAt(null);
        setLeft(SESSION_SECONDS);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, plant]);

  function toggle() {
    setLeft(SESSION_SECONDS);
    setEndsAt(endsAt === null ? Date.now() + SESSION_SECONDS * 1000 : null);
  }

  const minutes = String(Math.floor(left / 60)).padStart(2, "0");
  const secs = String(left % 60).padStart(2, "0");

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-sky-50 p-8 text-slate-800">
      <h1 className="text-3xl font-bold">Brain Garden</h1>
      <p className="font-mono text-6xl">
        {minutes}:{secs}
      </p>
      <button
        onClick={toggle}
        className="rounded-full bg-green-700 px-6 py-2 text-white hover:bg-green-800"
      >
        {endsAt === null ? "Start focusing" : "Give up"}
      </button>
      <p>Flowers grown: {seeds.length}</p>
      <Mystery flowers={seeds.length} />
      <div className="flex flex-wrap items-end justify-center gap-2">
        {seeds.map((seed, i) => (
          <Plant key={i} seed={seed} />
        ))}
      </div>
    </main>
  );
}