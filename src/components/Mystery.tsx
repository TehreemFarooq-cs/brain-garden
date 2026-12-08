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
  const [result, setResult] = useState<"" | "right" | "wrong">("");
  const solvable = CLUES.every((c) => flowers >= c.at);

  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold">The Buried Secret</h2>
      <p className="mt-1 text-sm text-slate-600">
        A gardener hid a tin box somewhere in this garden. Finish focus sessions to dig up three clues, then guess the hiding place.
      </p>
      <ol className="my-3 space-y-2">
        {CLUES.map((c, i) => {
          const found = flowers >= c.at;
          return (
            <li key={c.name} className={`rounded-lg border p-3 ${found ? "border-green-700 bg-green-50" : "border-dashed text-slate-500"}`}>
              {found ? (
                <>
                  <strong>{c.name}:</strong> {c.text}
                </>
              ) : (
                <>Clue {i + 1} is still buried. Sessions finished: {flowers} of {c.at}.</>
              )}
            </li>
          );
        })}
      </ol>
      {result === "right" ? (
        <p role="status" className="rounded-lg bg-amber-100 p-3">
          <strong>You solved it!</strong> Under the sundial lies the tin box. Inside is a packet of seeds and a note: &quot;Whoever finds this had the patience to grow a garden.&quot;
        </p>
      ) : (
        solvable && (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setResult(ANSWERS.includes(guess.trim().toLowerCase()) ? "right" : "wrong");
            }}
          >
            <input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              aria-label="Your answer"
              placeholder="Name the object (one word)"
              className="flex-1 rounded border px-3 py-2"
            />
            <button className="rounded bg-green-700 px-4 text-white">Guess</button>
          </form>
        )
      )}
      <p aria-live="polite" className="mt-2">
        {result === "wrong" && "Not quite. Which garden object uses a shadow to tell time?"}
      </p>
    </section>
  );
}