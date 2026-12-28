import { useState, useEffect } from "react";
export function Lab() {
  const [lab, L] = useState(0),
    [x, X] = useState(40),
    [run, R] = useState(false),
    [lamp, B] = useState(false),
    [distance, D] = useState(150),
    [murky, M] = useState(false);
  useEffect(() => {
    if (!run) return;
    const timer = setInterval(() => X((n) => Math.min(100, n + 1)), 70);
    return () => clearInterval(timer);
  }, [run]);
  useEffect(() => {
    if (x === 100) R(false);
  }, [x]);
  const depth = 2 * x,
    light = [0.075, 0.028, 0.013].map((k) =>
      Math.exp(-k * depth * (murky ? 2 : 1)),
    ),
    [r, g, b] = light;
  const fish = (y: number, c: string, name: string) => (
    <g transform={"translate(210 " + y + ")"}>
      <path
        d="M-55 0 L-89 -23 L-89 23Z M-55 0 Q0 -48 54 0 Q0 48 -55 0"
        fill={c}
      />
      <circle cx="34" cy="-4" r="4" fill="#01131c" />
      <text x="78" y="6">
        {name}
      </text>
    </g>
  );
  const v = lab === 2 ? x * 10 : lab === 1 ? x : depth;
  return (
    <div className="experiment">
      <small>Ocean lab · Interactive simulations</small>
      <h2>
        {
          [
            "Can a red fish disappear?",
            "One breath, two dives",
            "How far away is the reef?",
          ][lab]
        }
      </h2>
      <div className="row">
        {["Ocean light", "Turtle dives", "Echolocation"].map((a, i) => (
          <button
            key={i}
            className={lab === i ? "active" : ""}
            onClick={() => {
              L(i);
              X(0);
              R(false);
            }}
          >
            {a}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 500 238" fill="#d9ffff" fontSize="16">
        <rect
          width="500"
          height="238"
          fill={
            lab
              ? "#041c30"
              : "rgb(3," + (10 + 100 * g) + "," + (24 + 155 * b) + ")"
          }
        />
        {!lab ? (
          <>
            {lamp && (
              <ellipse
                cx="205"
                cy="120"
                rx="155"
                ry="120"
                fill="#fff7df"
                opacity=".2"
              />
            )}
            {["Red", "Green", "Blue"].map((n, i) =>
              fish(
                47 + i * 72,
                "rgb(" +
                  [0, 1, 2]
                    .map((j) => (j === i ? 240 : 25) * (lamp ? 1 : light[j]))
                    .join(",") +
                  ")",
                n + " · " + Math.round(light[i] * 100) + "%",
              ),
            )}
          </>
        ) : lab === 1 ? (
          <>
            {["Resting", "Swimming"].map((a, i) => {
              const left = Math.max(0, 100 - x * (i ? 2 : 1));
              return (
                <g key={a} transform={"translate(26 " + (55 + i * 105) + ")"}>
                  <text>
                    {a} · {left}% reserve
                  </text>
                  <rect y="14" width="440" height="22" fill="#193c53" rx="6" />
                  <rect
                    y="14"
                    width={left * 4.4}
                    height="22"
                    rx="6"
                    fill={i ? "#fba47f" : "#65ebca"}
                  />
                </g>
              );
            })}
          </>
        ) : (
          <>
            <text x="25" y="35">
              Sound travels about 1,500 m/s
            </text>
            <path d="M52 120H400" stroke="#779cac" strokeDasharray="4 5" />
            <circle cx="52" cy="120" r="14" fill="#72f2ce" />
            <path
              d={"M" + (52 + distance * 0.84) + " 60 l28 38 -14 36 25 50 h-39Z"}
              fill="#b47765"
            />
            <circle
              cx={
                52 + 0.84 * Math.max(0, distance - Math.abs(distance - v * 1.5))
              }
              cy="120"
              r="8"
              fill="#ffe68c"
            />
            <text x="25" y="212">
              {v * 1.5 >= 2 * distance
                ? "Echo received"
                : v * 1.5 >= distance
                  ? "Returning"
                  : "Outgoing pulse"}
            </text>
          </>
        )}
      </svg>
      <label>
        {["Depth", "Dive time", "Elapsed"][lab]} · {v}{" "}
        {["m", "steps", "ms"][lab]}
        <input
          type="range"
          min="0"
          max="100"
          value={x}
          onChange={(e) => {
            R(false);
            X(+e.target.value);
          }}
        />
      </label>
      <div className="row">
        <button
          className="primary"
          onClick={() => {
            if (x === 100) X(0);
            R(!run);
          }}
        >
          {run ? "Pause" : x === 100 ? "Replay" : "Run experiment"}
        </button>
        <button
          onClick={() => {
            X(0);
            R(false);
            B(false);
            M(false);
            D(150);
          }}
        >
          Reset
        </button>
        {!lab && (
          <>
            <button onClick={() => B(!lamp)}>
              {lamp ? "Switch off lamp" : "Shine white light"}
            </button>
            <button onClick={() => M(!murky)}>
              {murky ? "Clear water" : "Add sediment"}
            </button>
          </>
        )}
      </div>
      {lab === 2 && (
        <label>
          Reef distance · {distance} m
          <input
            type="range"
            min="30"
            max="450"
            step="15"
            value={distance}
            onChange={(e) => {
              D(+e.target.value);
              X(0);
              R(false);
            }}
          />
        </label>
      )}
      <p>
        {lab === 2
          ? "Echo time = 2 × " +
            distance +
            " ÷ 1,500 = " +
            Math.round((2000 * distance) / 1500) +
            " ms. The click travels to the reef and back. Double the distance and replay the pulse."
          : lab === 1
            ? x >= 50
              ? "The swimming turtle has used its model reserve. It would need to surface. The resting turtle uses the same supply more slowly."
              : "Drag time forward. Active muscles consume oxygen faster, so the swimming turtle has less time before it must surface."
            : lamp
              ? "The lamp supplies missing colours nearby. The percentages show ambient light, which has stayed the same."
              : "Lower the fish until red looks dark. Try the lamp at that same depth. Water absorbs red light faster than blue in clear ocean water."}
      </p>
      <p className="sub">
        Illustrative model ·{" "}
        {
          [
            "Selected light attenuation rates, not local water measurements.",
            "One and two units per step for comparison only.",
            "Constant sound speed, slowed playback.",
          ][lab]
        }
      </p>
    </div>
  );
}
