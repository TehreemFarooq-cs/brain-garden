"use client";

import { useState } from "react";

const CLUES = [
  { at: 1, name: "A rusty key", text: "Its tag reads: 'For the thing that keeps time.'" },
  { at: 3, name: "A torn letter", text: "'...I left it where the shadow tells the hour...'" },
  { at: 5, name: "A faded sketch", text: "A stone circle in a garden, with a triangle standing in its middle." },
];

// Note: the answer ships to the browser, so a determined player can find it.
const ANSWERS = ["sundial", "a sundial", "the sundial"];

export default function Mystery({ flowers }: { flowers: number }) {
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState("");
  const found = CLUES.filter((c) => flowers >= c.at);
  const next = CLUES.find((c) => flowers < c.at);

  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold">The Buried Secret</h2>
      <ul className="my-3 space-y-2">
        {found.map((c) => (
          <li key={c.name}>
            <strong>{c.name}:</strong> {c.text}
          </li>
        ))}
      </ul>
      {next ? (
        <p>Next clue at {next.at} flower(s).</p>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const right = ANSWERS.includes(guess.trim().toLowerCase());
            setResult(right ? "You solved it! It was hidden under the sundial." : "Not quite. Read the clues again.");
          }}
        >
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            aria-label="Your answer"
            placeholder="Where is it hidden?"
            className="flex-1 rounded border px-3 py-2"
          />
          <button className="rounded bg-green-700 px-4 text-white">Guess</button>
        </form>
      )}
      <p aria-live="polite" className="mt-2">{result}</p>
    </section>
  );
}