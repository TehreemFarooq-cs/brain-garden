"use client";

import { useState } from "react";
import Plant from "@/components/Plant";

const PER_PLOT = 15;

export default function GardenBed({ seeds }: { seeds: number[] }) {
  // null means "follow the newest plot".
  const [chosen, setChosen] = useState<number | null>(null);
  const plots = Math.max(1, Math.ceil(seeds.length / PER_PLOT));
  const plot = Math.min(chosen ?? plots - 1, plots - 1);
  const shown = seeds.slice(plot * PER_PLOT, (plot + 1) * PER_PLOT);
  const go = (next: number) => setChosen(next === plots - 1 ? null : next);

  return (
    <div className="w-full max-w-3xl rounded-3xl bg-gradient-to-b from-sky-100 to-lime-100 p-5 text-slate-800">
      <h2 className="text-center text-xl font-bold">Your garden: {seeds.length} plants</h2>
      <div className="mt-4 rounded-2xl bg-[#8fc779] px-3 pb-4 pt-2">
        <ul className="grid grid-cols-5 gap-x-2">
          {Array.from({ length: PER_PLOT }, (_, i) => (
            <li key={`${plot}-${i}`} className="flex h-32 items-end justify-center">
              {i < shown.length ? (
                <div className="w-full max-w-20 [&>svg]:h-auto [&>svg]:w-full">
                  <Plant seed={shown[i]} />
                </div>
              ) : (
                <div className="mb-1 h-2 w-10 rounded-full bg-[#7a5436]/40" aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
      </div>
      {plots > 1 && (
        <nav aria-label="Garden plots" className="mt-4 flex items-center justify-center gap-4">
          <button
            onClick={() => go(plot - 1)}
            disabled={plot === 0}
            className="rounded-full bg-white px-4 py-2 font-bold disabled:opacity-40"
          >
            Older
          </button>
          <span>
            Plot {plot + 1} of {plots}
          </span>
          <button
            onClick={() => go(plot + 1)}
            disabled={plot === plots - 1}
            className="rounded-full bg-white px-4 py-2 font-bold disabled:opacity-40"
          >
            Newer
          </button>
        </nav>
      )}
    </div>
  );
}