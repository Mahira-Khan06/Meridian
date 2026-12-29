import { useState, useEffect, lazy, Suspense } from "react";
import { tracks, land } from "./tracks";
import { subjects } from "./subjects";
import { Research } from "./Research";
import { Further } from "./Online";
import { FieldMedia } from "./FieldMedia";
import { Robot, useVoice } from "./Robot";
import { api, type Store } from "./sync";
import "./science.css";
const Model = lazy(() => import("./Model")),
  Gallery = lazy(() => import("./Gallery"));
import { stations } from "./stations";
const phases = [
  [
    "Planula",
    "A fertilised egg develops into a tiny ciliated larva. It swims briefly before settling on a suitable submerged surface.",
  ],
  [
    "Polyp",
    "Attached by its base, the young polyp catches prey with tentacles. It can persist and multiply by budding.",
  ],
  [
    "Strobila",
    "The polyp forms a stack of discs. Each developing disc becomes a juvenile jelly. This process is called strobilation.",
  ],
  [
    "Ephyra",
    "A disc separates and begins swimming. The lobed juvenile pulses through the water, feeding and growing.",
  ],
  [
    "Medusa",
    "The bell expands and reproductive tissues mature. Adults produce eggs or sperm, beginning another generation.",
  ],
];
const organs = [
  [
    0,
    "Green sea turtle",
    "Air → lungs → blood",
    "A rigid shell restricts rib movement. Muscles shift the internal organs to ventilate the lungs. A diving turtle must eventually return to air.",
  ],
  [
    7,
    "Common octopus",
    "Water → gills → blood",
    "Two branchial hearts drive blood through the gills. The systemic heart distributes oxygenated blood. Copper-containing hemocyanin carries oxygen.",
  ],
  [
    5,
    "Giant manta ray",
    "Water → gill surfaces → blood",
    "Water entering the mouth passes filter lobes that separate food particles. Gas exchange takes place across thin gill tissue, a separate function.",
  ],
  [
    1,
    "Jellyfish",
    "Water → body surfaces",
    "There is no central heart or pair of lungs. Oxygen diffuses across thin tissues. The radial canals distribute digested nutrients.",
  ],
] as const;
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function Range({
  name,
  n,
  max,
  set,
  unit = "",
}: {
  name: string;
  n: number;
  max: number;
  set: (v: number) => void;
  unit?: string;
}) {
  return (
    <label>
      {name} · {n}
      {unit}
      <input
        aria-label={name}
        type="range"
        step={max < 1 ? 0.1 : 1}
        min={0}
        max={max}
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function useTimeline(end: number, delay: number) {
  const [i, I] = useState(0),
    [playing, P] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (i >= end) {
      P(false);
      return;
    }
    const t = setTimeout(() => I(i + 1), delay);
    return () => clearTimeout(t);
  }, [playing, end, i, delay]);
  return {
    i,
    move: (v: number) => {
      P(false);
      I(v);
    },
    button: (
      <button
        onClick={() => {
          if (i >= end) I(0);
          P(!playing);
        }}
      >
        {playing ? "Pause" : i >= end ? "Replay" : "Play"}
      </button>
    ),
  };
}
function Track() {
  const [animal, A] = useState("Sparticus"),
    { fixes, species } = tracks[animal];
  const { i, move, button } = useTimeline(fixes.length - 1, 165);
  const [date, x, y] = fixes[i];
  const xy = ([, a, b]: [string, number, number]) => [
    (a - 53) * 11,
    (22 - b) * 11,
  ];
  return (
    <>
      <div className="row">
        <select
          aria-label="Tracked turtle"
          value={animal}
          onChange={(e) => {
            move(0);
            A(e.target.value);
          }}
        >
          {Object.keys(tracks).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        {button}
        <b>
          {species} · {date}
        </b>
      </div>
      <svg
        className="science"
        viewBox="0 0 560 410"
        aria-label="Satellite positions in the Indian Ocean"
        role="img"
      >
        {seq(10).map((j) => (
          <path
            key={j}
            d={"M" + j * 55 + " 0v410 M0 " + j * 55 + "h560"}
            stroke="#96c6de22"
          />
        ))}
        <path d={land} fill="#44626a" stroke="#80a3ab" />
        <g fill="#ccdfdf" fontSize="13">
          <text x="238" y="42">
            INDIA
          </text>
          <text x="134" y="185">
            Maldives
          </text>
          <text x="278" y="165">
            Sri Lanka
          </text>
          <text x="90" y="332" letterSpacing="4">
            INDIAN OCEAN
          </text>
        </g>
        <polyline
          points={fixes
            .slice(0, i + 1)
            .map((f) => xy(f).join(","))
            .join(" ")}
          stroke="#70f9d0"
          fill="none"
          strokeWidth="2"
        />
        <circle cx={xy(fixes[0])[0]} cy={xy(fixes[0])[1]} r="4" fill="white" />
        <circle
          cx={xy(fixes[i])[0]}
          cy={xy(fixes[i])[1]}
          r="6"
          fill="#ffbd6a"
          stroke="white"
        />
      </svg>
      <Range
        name="Recorded position"
        n={i + 1}
        max={fixes.length}
        set={(v) => move(Math.max(0, v - 1))}
      />
      <p>
        {Math.abs(y)}° {y < 0 ? "S" : "N"} · {x}° E · {fixes[0][0]} –{" "}
        {fixes.at(-1)![0]}
      </p>
      <p className="sub">
        Himpson, Le Berre & Hodges · PLOS ONE · DOI
        10.1371/journal.pone.0351541.s001 · CC BY 4.0. Every third fix plus
        endpoints, rounded. Playback steps through fixes at equal intervals.
        Coastlines from Natural Earth.
      </p>
    </>
  );
}
function Jelly() {
  const { i, move, button } = useTimeline(4, 4000);
  return (
    <>
      <svg
        className="science"
        viewBox="0 0 540 245"
        role="img"
        aria-label={phases[i][0]}
      >
        <defs>
          <radialGradient id="gel">
            <stop stopColor="#ffa794" stopOpacity=".3" />
            <stop offset="1" stopColor="#ffb99c" stopOpacity=".8" />
          </radialGradient>
        </defs>
        <g
          key={i}
          transform="translate(270 120)"
          stroke="#ffd2b3"
          fill="url(#gel)"
          strokeWidth="2"
        >
          {i === 0 ? (
            <g className="drift">
              <ellipse rx="44" ry="19" />
              {seq(36).map((j) => (
                <path
                  key={j}
                  d={
                    "M" +
                    44 * Math.cos(j * 0.175) +
                    " " +
                    19 * Math.sin(j * 0.175) +
                    "l-5 -6"
                  }
                />
              ))}
            </g>
          ) : i < 3 ? (
            <>
              <path d="M-80 91H80 M-9 90Q0 50-22-18H22Q0 50 9 90Z" />
              {seq(i === 2 ? 8 : 1).map((j) => (
                <ellipse key={j} cy={-20 + j * 9} rx={35 - j * 2} ry="7" />
              ))}
              {seq(9).map((j) => (
                <path
                  key={j}
                  d={"M0 -22Q" + (j - 4) * 21 + " -42 " + (j - 4) * 15 + " -88"}
                  fill="none"
                />
              ))}
            </>
          ) : i === 3 ? (
            <g className="drift">
              {seq(8).map((j) => (
                <path
                  key={j}
                  d="M0 0Q-19-29-12-62L0-51 12-62Q19-29 0 0"
                  transform={"rotate(" + j * 45 + ")"}
                />
              ))}
              <circle r="18" />
            </g>
          ) : (
            <g className="drift">
              <path d="M-99 0C-83-115 83-115 99 0Q0 20-99 0Z" />
              {seq(19).map((j) => (
                <path
                  key={j}
                  d={
                    "M" +
                    (j - 9) * 10 +
                    " 3q-14 24 0 46t0 " +
                    (20 + Math.sin(j) * 17)
                  }
                  fill="none"
                  opacity=".7"
                />
              ))}
              {seq(4).map((j) => (
                <ellipse key={j} cx={(j - 1.5) * 19} cy="-35" rx="9" ry="16" />
              ))}
            </g>
          )}
        </g>
      </svg>
      <div className="row">
        {button}
        {phases.map(([t], j) => (
          <button
            key={t}
            className={i === j ? "active" : ""}
            onClick={() => move(j)}
          >
            {t}
          </button>
        ))}
      </div>
      <p>{phases[i][1]}</p>
    </>
  );
}
function Forest() {
  const [pred, P] = useState(7),
    [grazers, G] = useState(5);
  let kelp = 0.8,
    u = grazers / 10;
  const history = seq(25).map(() => {
    const pair = [kelp, u];
    kelp = Math.min(
      1,
      Math.max(0, kelp + 0.26 * kelp * (1 - kelp) - 0.35 * u * kelp),
    );
    u = Math.max(
      0,
      Math.min(1, u + 0.28 * u * kelp * (1 - u) - 0.024 * pred * u),
    );
    return pair;
  });
  const { i, move, button } = useTimeline(24, 330);
  return (
    <>
      <svg
        viewBox="0 0 520 232"
        className="science"
        role="img"
        aria-label="Relative kelp cover and urchin abundance over simulated steps"
      >
        {seq(5).map((j) => (
          <path
            key={j}
            d={"M24 " + (20 + 42 * j) + "h472"}
            stroke="#ffffff28"
          />
        ))}
        {[0, 1].map((n) => (
          <polyline
            key={n}
            fill="none"
            strokeWidth="3"
            stroke={n ? "#ffb490" : "#61eed2"}
            points={history
              .slice(0, i + 1)
              .map((a, j) => 24 + 19.6 * j + "," + (188 - 168 * a[n]))
              .join(" ")}
          />
        ))}
        <text x="24" y="216" fill="#61eed2">
          Kelp {Math.round(history[i][0] * 100)}%
        </text>
        <text x="210" y="216" fill="#ffb490">
          Urchins {Math.round(history[i][1] * 100)}%
        </text>
        <text x="410" y="216" fill="white">
          Step {i}
        </text>
      </svg>
      <div className="row">
        {button}
        <button
          onClick={() => {
            P(0);
            move(24);
          }}
        >
          Remove otters
        </button>
        <button
          onClick={() => {
            P(10);
            move(24);
          }}
        >
          Restore otters
        </button>
      </div>
      <Range
        name="Otter predation"
        n={pred}
        max={10}
        set={(v) => {
          P(v);
          move(24);
        }}
      />
      <Range
        name="Starting urchins"
        n={grazers}
        max={10}
        set={(v) => {
          G(v);
          move(24);
        }}
      />
      <p>
        {history[i][0] < 0.35
          ? "Heavy grazing has opened up the canopy. Young fish lose shelter as kelp disappears."
          : "Kelp provides shelter and food. Compare the two scenarios with the same initial number of urchins."}
      </p>
      <small>
        Relative indices · illustrative model, no measured population estimates
      </small>
    </>
  );
}
function Reef() {
  const [heat, H] = useState(2),
    [weeks, W] = useState(4),
    [acid, A] = useState(1),
    [sed, S] = useState(0);
  return (
    <>
      <div className="reefScene">
        <img
          src="/art/26.webp"
          style={{
            filter:
              "saturate(" +
              Math.max(0.04, 1 - (heat * weeks) / 24) +
              ") brightness(" +
              Math.min(1.7, 1 + (heat * weeks) / 32) +
              ") blur(" +
              sed * 0.24 +
              "px)",
          }}
          alt="Simulated heat and sediment stress on a coral reef"
        />
        <span>Illustrative reef</span>
      </div>
      <Range
        name="Warming above local summer baseline"
        unit=" °C"
        n={heat}
        max={4}
        set={H}
      />
      <Range name="Weeks exposed" n={weeks} max={12} set={W} />
      <Range
        name="pH decrease"
        n={acid / 10}
        max={0.5}
        set={(v) => A(Math.round(v * 10))}
      />
      <Range name="Suspended sediment" n={sed} max={10} set={S} />
      <p>
        {heat * weeks > 8
          ? "Extended warming raises bleaching risk."
          : "Brief or absent warming produces less bleaching in this demonstration."}{" "}
        A pH decrease of {(acid / 10).toFixed(1)} corresponds to{" "}
        {(10 ** (acid / 10)).toFixed(2)}× the initial hydrogen ion activity.{" "}
        {sed > 3
          ? "Sediment blocks light and can smother polyps."
          : "Clearer water lets more light reach the algae."}
      </p>
      <button
        onClick={() => {
          H(0);
          W(0);
          A(0);
          S(0);
        }}
      >
        Compare with baseline
      </button>
      <p className="sub">
        Colour and turbidity are schematic. Resetting shows baseline conditions,
        not instant biological recovery.
      </p>
    </>
  );
}
function Light() {
  const [mode, M] = useState(0),
    [intensity, I] = useState(5),
    [glow, G] = useState(true);
  const species = [2, 22, 23],
    a = [
      "A luminous lure draws prey toward the mouth. In many deep-sea anglerfish, bacteria produce the light.",
      "Light from ventral photophores can match the glow filtering down from above. Too bright or too dim, and the silhouette becomes easier to see.",
      "A vampire squid can release luminous mucus from its arm tips. Glowing particles can distract a predator during escape.",
    ];
  return (
    <>
      <div className="row">
        {["Lure prey", "Conceal silhouette", "Distract predator"].map(
          (t, j) => (
            <button
              key={j}
              className={mode === j ? "active" : ""}
              onClick={() => M(j)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      <div className="reefScene">
        <img
          src={"/art/" + species[mode] + ".webp"}
          alt={a[mode]}
          style={{ filter: "brightness(.5)" }}
        />
        {glow &&
          seq([1, 8, 35][mode]).map((j) => (
            <i
              key={j}
              style={{
                left:
                  (mode === 0
                    ? 31
                    : mode === 1
                      ? 30 + j * 5
                      : 64 + 27 * Math.sin(j)) + "%",
                top:
                  (mode === 0
                    ? 29
                    : mode === 1
                      ? 61 + 4 * Math.sin(j * 0.45)
                      : 59 + 26 * Math.sin(j * 3.8)) + "%",
                opacity: intensity / 10,
                animationDelay: -j * 0.18 + "s",
              }}
            />
          ))}
      </div>
      <button onClick={() => G(!glow)}>
        {glow ? "Disable glow" : "Enable glow"}
      </button>
      <Range name="Light emission" n={intensity} max={10} set={I} />
      <p>{a[mode]}</p>
      <p className="sub">
        Illustrated mechanisms. Glows show approximate positions.
      </p>
    </>
  );
}
function Compare() {
  const [i, I] = useState(0),
    [j, J] = useState(1),
    [show, V] = useState(false);
  const s = subjects.find((x) => x.id === organs[i][0])!;
  return (
    <>
      <div className="pair">
        {[i, j].map((v, k) => (
          <div key={k}>
            <select
              aria-label={k ? "Compare with" : "Study animal"}
              value={v}
              onChange={(e) => {
                const n = +e.target.value;
                if (n === i || n === j) {
                  I(j);
                  J(i);
                } else if (k) J(n);
                else I(n);
              }}
            >
              {organs.map((o, n) => (
                <option key={n} value={n}>
                  {o[1]}
                </option>
              ))}
            </select>
            <img src={"/art/" + organs[v][0] + ".webp"} alt={organs[v][1]} />
            <b>{organs[v][2]}</b>
            <p>{organs[v][3]}</p>
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => V(!show)}>
        {show ? "Close cutaway" : "Inspect " + s.name + " in 3D"}
      </button>
      {show && (
        <Suspense fallback="Opening…">
          {i === 0 ? <Model /> : <Gallery key={i} s={s} />}
        </Suspense>
      )}
    </>
  );
}
const experiments = [Compare, Jelly, Forest, Reef, Light, Track];
export function Lab({ store, ai = false }: { store?: Store; ai?: boolean }) {
  const [n, N] = useState(0),
    [tab, T] = useState("Experiment"),
    [query, Q] = useState(""),
    [answer, A] = useState(""),
    [busy, B] = useState(false);
  const voice = useVoice(),
    [name, title, term, body] = stations[n],
    Experiment = experiments[n];
  const s = subjects.find((x) => x.id === [0, 1, 12, 26, 2, 0][n])!;
  const key = "note:" + (91 + n);
  return (
    <div className="oceanLab">
      <small>Meridian / Ocean Lab</small>
      <h2>{title}</h2>
      <div className="stations">
        {stations.map(([a], j) => (
          <button
            key={a}
            aria-pressed={j === n}
            className={n === j ? "active" : ""}
            onClick={() => {
              voice.stop();
              N(j);
              T("Experiment");
              Q(stations[j][2]);
              A("");
            }}
          >
            {a}
          </button>
        ))}
      </div>
      <div className="row labtabs">
        {["Experiment", "Footage", "Papers", "Guide", "Notes"].map((t) => (
          <button
            className={tab === t ? "active" : ""}
            key={t}
            onClick={() => {
              voice.stop();
              T(t);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div hidden={tab !== "Experiment"}>
        <Experiment key={n} />
        <p>{body}</p>
      </div>
      {tab === "Footage" && (
        <>
          <FieldMedia s={s} chapter={0} title={title} />
          <Further s={{ ...s, name: term }} initial="video" />
        </>
      )}
      {tab === "Papers" && (
        <>
          <input
            aria-label="Research topic"
            value={query || ""}
            placeholder={term}
            onChange={(e) => Q(e.target.value)}
          />
          <Research q={query || term} search={Q} store={store} ai={ai} />
        </>
      )}
      {tab === "Guide" && (
        <div className="labTeacher">
          <Robot talk={voice.speaking} thinking={busy} />
          <p>{body}</p>
          <button
            onClick={() => (voice.speaking ? voice.stop() : voice.read(body))}
          >
            {voice.speaking ? "Stop" : "Read aloud"}
          </button>
          {ai && (
            <button
              disabled={busy}
              onClick={async () => {
                B(true);
                try {
                  const d = await api("ask", {
                    lab: n,
                    question:
                      "Give a step-by-step explanation and an observation to try in this experiment.",
                  });
                  A(d.answer);
                } catch {
                  A("Teacher unavailable. Try again shortly.");
                } finally {
                  B(false);
                }
              }}
            >
              Explain experiment
            </button>
          )}
          <p>{answer}</p>
        </div>
      )}
      {tab === "Notes" &&
        (store ? (
          <label>
            {name} · {store.status}
            <textarea
              maxLength={38000}
              value={store.read(key)}
              onChange={(e) => store.write(key, e.target.value)}
              placeholder="Record what changed and why…"
            />
          </label>
        ) : (
          <p>Sign in from the top bar to keep lab notes.</p>
        ))}
    </div>
  );
}
