import { PlantBody, Sprout } from "@/components/Plant";
import type { GardenPlant } from "@/lib/useGarden";

const FIREFLIES = [[360, 520], [480, 640], [830, 470], [760, 600], [920, 520]];

// Hand-placed spots in scene coordinates, in the order plants are planted.
// x and y are where the plant touches the ground, k is its size (smaller = farther away).
const SLOT_POSITIONS = [
  { x: 400, y: 690, k: 0.6 },
  { x: 900, y: 775, k: 0.75 },
  { x: 130, y: 710, k: 0.6 },
  { x: 1210, y: 640, k: 0.5 },
  { x: 300, y: 775, k: 0.75 },
  { x: 980, y: 630, k: 0.45 },
  { x: 1130, y: 780, k: 0.7 },
  { x: 210, y: 650, k: 0.5 },
];

function Placed({ plant, slot }: { plant: GardenPlant; slot: (typeof SLOT_POSITIONS)[number] }) {
  const { x, y, k } = slot;
  return (
    <svg x={x - 60 * k} y={y - 192 * k} width={120 * k} height={200 * k} viewBox="0 0 120 200" overflow="visible">
      <ellipse cx={60} cy={192} rx={30} ry={6} fill="#7a5436" />
      {plant.stage <= 1 ? (
        <Sprout />
      ) : (
        <g transform={`translate(60 192) scale(${plant.stage === 2 ? 0.62 : 1}) translate(-60 -192)`}>
          <PlantBody seed={plant.seed} />
        </g>
      )}
    </svg>
  );
}

export default function GardenScene({ plants }: { plants: GardenPlant[] }) {
  // Farther plants (smaller y) are drawn first so nearer ones overlap them.
  const placed = plants
    .map((plant, i) => ({ plant, slot: SLOT_POSITIONS[i], i }))
    .filter((p) => p.slot)
    .sort((a, b) => a.slot.y - b.slot.y);

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#1e3556] via-[#4f7d84] to-[#f2b880]" aria-hidden="true">
      {/* Sun and stars are placed against the screen, so they are never cropped. */}
      <div className="absolute right-6 top-6 h-16 w-16 rounded-full bg-[#ffe9b0] shadow-[0_0_0_18px_rgba(255,233,176,0.15)] sm:right-[12%] sm:h-24 sm:w-24" />
      {[[8, 22], [20, 9], [31, 28], [69, 7], [94, 40]].map(([x, y]) => (
        <div key={x} className="absolute h-1 w-1 rounded-full bg-white" style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
      <svg viewBox="0 220 1280 580" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <path d="M0 430L190 270L330 390L470 300L660 450L850 285L1040 410L1160 330L1280 400V560H0Z" fill="#46687a" />
        <path d="M0 470L40 360L80 460L120 330L170 470L220 385L265 485L320 420L360 500H920L965 410L1005 490L1060 340L1110 470L1160 370L1205 465L1245 350L1280 440V580H0Z" fill="#254a48" />
        <path d="M0 480Q320 430 640 495T1280 470V800H0Z" fill="#4f8a5b" />
        <path d="M0 590Q340 540 700 610T1280 575V800H0Z" fill="#3a7050" />
        <path d="M600 520Q700 590 560 660Q460 720 520 800H760Q660 720 720 670Q800 590 650 520Z" fill="#d9bf94" />

        {/* Pond */}
        <ellipse cx="1040" cy="690" rx="150" ry="46" fill="#6fb3bd" />
        <path d="M975 682h70M1050 710h60" stroke="#cdeef0" strokeWidth="4" strokeLinecap="round" />

        {/* Sundial */}
        <path d="M804 560h32l8 64h-48Z" fill="#b8b4a8" />
        <ellipse cx="820" cy="558" rx="44" ry="13" fill="#d8d4c6" />
        <path d="M818 558V522L844 558Z" fill="#8f7a4a" />

        {/* Fence */}
        <path d="M0 560H430M0 590H430M40 535v80M130 535v80M220 535v80M310 535v80M400 535v80" stroke="#c99a6b" strokeWidth="10" />

        {placed.map(({ plant, slot, i }) => (
          <Placed key={i} plant={plant} slot={slot} />
        ))}

        {FIREFLIES.map(([x, y], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="4"
            fill="#fff3a6"
            className="animate-pulse motion-reduce:animate-none"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}
      </svg>
    </div>
  );
}