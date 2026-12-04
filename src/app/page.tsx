"use client";

import { useState } from "react";
import Plant from "@/components/Plant";

export default function Home() {
  const [seed, setSeed] = useState(1);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-sky-50 text-slate-800">
      <h1 className="text-3xl font-bold">Brain Garden</h1>
      <Plant seed={seed} />
      <p>Seed: {seed}</p>
      <button
        onClick={() => setSeed((s) => s + 1)}
        className="rounded-full bg-green-700 px-6 py-2 text-white hover:bg-green-800"
      >
        Grow another
      </button>
    </main>
  );
}