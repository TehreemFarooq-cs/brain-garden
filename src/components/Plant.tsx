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

export default function Plant({ seed }: { seed: number }) {
  const rand = seededRandom(seed);
  const height = 70 + rand() * 70;
  const bend = (rand() - 0.5) * 40;
  const petals = 5 + Math.floor(rand() * 5);
  const petalLength = 14 + rand() * 12;
  const hue = Math.floor(rand() * 360);
  const topX = 60 + bend / 2;
  const topY = 190 - height;

  return (
    <svg viewBox="0 0 120 200" width={180} height={300} role="img" aria-label={`Flower ${seed}`}>
      <path
        d={`M60 190 Q ${60 + bend} ${190 - height / 2} ${topX} ${topY}`}
        stroke="#3f8f4f"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx={60 + bend / 2 + 10}
        cy={190 - height / 2}
        rx={12}
        ry={5}
        fill="#4fa862"
        transform={`rotate(-30 ${60 + bend / 2 + 10} ${190 - height / 2})`}
      />
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          cx={topX}
          cy={topY - petalLength / 2}
          rx={petalLength / 3}
          ry={petalLength / 2}
          fill={`hsl(${hue} 75% 65%)`}
          opacity={0.9}
          transform={`rotate(${(360 / petals) * i} ${topX} ${topY})`}
        />
      ))}
      <circle cx={topX} cy={topY} r={6} fill="#f6c945" />
      <ellipse cx={60} cy={192} rx={30} ry={6} fill="#7a5436" />
    </svg>
  );
}