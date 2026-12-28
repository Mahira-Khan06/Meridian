import { useState } from "react";
const stages = [
  [
    "Nest",
    "Incubation takes roughly two months. Warm sand during a sensitive phase tends to produce more females.",
  ],
  [
    "Hatchling",
    "The bright horizon helps orient hatchlings. Artificial lighting can lead them inland.",
  ],
  [
    "Offshore",
    "Currents move young turtles offshore. Look for floating cover instead of a shallow grazing meadow.",
  ],
  [
    "Coastal juvenile",
    "As they grow, many move to coastal feeding grounds with algae and seagrasses.",
  ],
  [
    "Breeding adult",
    "A female can travel from her feeding area back to the region where she hatched, then return to sea.",
  ],
];
export function Life() {
  const [stage, S] = useState(0);
  const [x, y] = [
    [51, 82],
    [125, 107],
    [331, 86],
    [211, 162],
    [81, 92],
  ][stage];
  return (
    <div className="life">
      <small>Interactive life cycle</small>
      <svg
        viewBox="0 0 400 220"
        role="img"
        aria-label="Schematic journey between a beach, offshore waters and coastal feeding habitat"
      >
        <rect width="400" height="220" fill="#053557" />
        <path d="M0 0H186Q100 50 185 114T258 220H0" fill="#106074" />
        <path d="M0 0H109Q44 66 111 114T144 220H0" fill="#229690" />
        <path d="M0 0H82Q51 67 92 131T110 220H0" fill="#dab881" />
        <path
          d="M51 82Q250 146 331 86Q300 171 211 162Q96 153 81 92L51 82"
          stroke="#fff"
          opacity=".75"
          fill="none"
          strokeDasharray="3 5"
        />
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <path
            key={n}
            transform={"translate(" + (149 + n * 10) + " 211)"}
            d="M0 0q2 -16 -6 -22M0 0q0 -19 4 -26"
            stroke="#8dcda2"
            strokeWidth="3"
            fill="none"
          />
        ))}
        <g fontSize="12" fill="white">
          <text x="12" y="32" fill="#372411">
            Beach
          </text>
          <text x="266" y="32">
            Open ocean
          </text>
          <text x="226" y="202">
            Feeding ground
          </text>
        </g>
        <g
          style={{
            transform: "translate(" + x + "px," + y + "px)",
            transition: "transform .9s",
          }}
        >
          <circle r="20" fill="#011f38" opacity=".6" />
          <circle r="7" fill="#e8ffaf" />
        </g>
      </svg>
      <input
        type="range"
        min="0"
        max="4"
        aria-label="Life stage"
        value={stage}
        onChange={(e) => S(+e.target.value)}
      />
      <strong>
        {stage + 1} / 5 · {stages[stage][0]}
      </strong>
      <p>{stages[stage][1]}</p>
      <span className="sub">
        Drag through the five stages. This is a habitat diagram, not a measured
        satellite track.
      </span>
    </div>
  );
}
