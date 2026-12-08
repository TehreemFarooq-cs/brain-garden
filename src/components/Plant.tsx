// Small seeded random generator (mulberry32): same seed, same plant.
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Kind = "flower" | "tree" | "mushroom" | "glowbloom";

// The last digit picks the kind: 50% flower, 20% tree, 20% mushroom, 10% rare.
function kindOf(seed: number): Kind {
  const roll = seed % 10;
  if (roll < 5) return "flower";
  if (roll < 7) return "tree";
  if (roll < 9) return "mushroom";
  return "glowbloom";
}

function Bloom({ rand, glow }: { rand: () => number; glow: boolean }) {
  const height = 70 + rand() * 70;
  const bend = (rand() - 0.5) * 40;
  const petals = 5 + Math.floor(rand() * 5);
  const petalLength = 14 + rand() * 12;
  const hue = Math.floor(rand() * 360);
  const topX = 60 + bend / 2;
  const topY = 190 - height;
  const midY = 190 - height / 2;
  const leafX = 60 + bend / 2 + 10;

  return (
    <>
      <path
        d={`M60 190 Q ${60 + bend} ${midY} ${topX} ${topY}`}
        stroke="#3f8f4f"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx={leafX} cy={midY} rx={12} ry={5} fill="#4fa862" transform={`rotate(-30 ${leafX} ${midY})`} />
      {glow && <circle cx={topX} cy={topY} r={petalLength + 10} fill="#67e8f9" opacity={0.35} />}
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          cx={topX}
          cy={topY - petalLength / 2}
          rx={petalLength / 3}
          ry={petalLength / 2}
          fill={glow ? "#22d3ee" : `hsl(${hue} 75% 65%)`}
          opacity={0.9}
          transform={`rotate(${(360 / petals) * i} ${topX} ${topY})`}
        />
      ))}
      <circle cx={topX} cy={topY} r={6} fill={glow ? "#ffffff" : "#f6c945"} />
    </>
  );
}

function Tree({ rand }: { rand: () => number }) {
  const height = 60 + rand() * 40;
  const top = 190 - height;
  const hue = 90 + Math.floor(rand() * 60);

  return (
    <>
      <rect x={55} y={top} width={10} height={height} rx={3} fill="#8b5a2b" />
      {Array.from({ length: 6 }, (_, i) => (
        <circle
          key={i}
          cx={60 + (rand() - 0.5) * 50}
          cy={top + (rand() - 0.5) * 36}
          r={18 + rand() * 10}
          fill={`hsl(${hue} 45% ${32 + rand() * 20}%)`}
        />
      ))}
    </>
  );
}

function Mushroom({ rand }: { rand: () => number }) {
  const height = 30 + rand() * 35;
  const width = 28 + rand() * 18;
  const top = 190 - height;
  const hue = Math.floor(rand() * 50);

  return (
    <>
      <rect x={52} y={top} width={16} height={height} rx={7} fill="#f1e4cc" />
      <path d={`M${60 - width} ${top + 4} Q 60 ${top - width * 1.4} ${60 + width} ${top + 4} Z`} fill={`hsl(${hue} 70% 52%)`} />
      {[-0.45, 0, 0.45].map((x) => (
        <circle key={x} cx={60 + x * width} cy={top - 8 - rand() * 8} r={3 + rand() * 2} fill="#fff7ed" />
      ))}
    </>
  );
}

// The plant itself, drawn in a 120 x 200 box with its base at (60, 190).
export function PlantBody({ seed }: { seed: number }) {
  const rand = seededRandom(seed);
  const kind = kindOf(seed);
  if (kind === "tree") return <Tree rand={rand} />;
  if (kind === "mushroom") return <Mushroom rand={rand} />;
  return <Bloom rand={rand} glow={kind === "glowbloom"} />;
}

// Stage 1 of every plant: a tiny sprout.
export function Sprout() {
  return (
    <g transform="translate(60 192) scale(1.5) translate(-60 -192)">
      <path d="M60 190V160" stroke="#3f8f4f" strokeWidth={4} strokeLinecap="round" fill="none" />
      <ellipse cx={50} cy={158} rx={10} ry={5} fill="#4fa862" transform="rotate(-30 50 158)" />
      <ellipse cx={70} cy={154} rx={10} ry={5} fill="#5fbf7a" transform="rotate(30 70 154)" />
    </g>
  );
}

export default function Plant({ seed }: { seed: number }) {
  return (
    <svg viewBox="0 0 120 200" width={180} height={300} role="img" aria-label={`Plant ${seed}`}>
      <PlantBody seed={seed} />
      <ellipse cx={60} cy={192} rx={30} ry={6} fill="#7a5436" />
    </svg>
  );
}