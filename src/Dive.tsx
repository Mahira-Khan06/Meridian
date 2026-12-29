import { useState } from "react";
import { api, type Store } from "./sync";
import { subjects } from "./subjects";
import { register } from "./Online";
import { MoreLife } from "./Explore";
import { FieldMedia } from "./FieldMedia";
const zones = [
  [
    "Sunlight",
    "0–200 m",
    "Who feeds the reef?",
    "Sunlit water supports photosynthesis. Microscopic phytoplankton sustain open-water food webs, while many reef corals rely on algae living in their tissue. Compare a grazing turtle with a plankton-filtering ray.",
    "Follow energy from algae or plankton to a larger animal.",
  ],
  [
    "Twilight",
    "200–1,000 m",
    "The nightly commute",
    "The light here is too weak to sustain most photosynthesis. Many lanternfishes shelter at depth by day and ascend after dusk to feed on zooplankton. Returning animals carry carbon into deeper water.",
    "Compare a migrating lanternfish with a vampire squid collecting sinking particles.",
  ],
  [
    "Midnight",
    "1,000–4,000 m",
    "Finding food without daylight",
    "Sunlight has disappeared. Some predators wait with an illuminated lure. Others detect moving prey using sensory systems tuned to disturbances in the surrounding water. Large mouths help exploit infrequent meals.",
    "Compare the hunting tactics of a seadevil and a gulper eel.",
  ],
  [
    "Abyssal",
    "4,000–6,000 m",
    "Food from above",
    "Dead plankton, waste and other organic fragments sink as marine snow. Sediment feeders recycle the fraction that reaches the abyssal plain. A large carcass can supply an unusually concentrated food source.",
    "Look for the different ways scavengers and sediment feeders gather food.",
  ],
  [
    "Hadal",
    "6,000–11,000 m",
    "Living in a trench",
    "Deep trenches can concentrate organic debris. Snailfish lack a gas-filled swim bladder, but pressure also affects proteins. Below the known fish range, invertebrates and microbes are still active.",
    "Compare fish at the upper trench with amphipods farther down.",
  ],
];
const depth = [12, 500, 1200, 4300, 7200];
const local = [[0, 5, 6, 7, 8, 9, 10, 11, 12], [22, 23, 1], [2], [20], [21]];
const guests = [
  ["Reef manta ray", "Hawksbill sea turtle"],
  ["Barreleye", "Hatchetfish", "Bristlemouth"],
  ["Gulper eel", "Fangtooth", "Black swallower", "Giant squid"],
  ["Tripod fish", "Dumbo octopus", "Sea pig", "Grenadier fish"],
  ["Hirondellea gigas", "Alicella gigantea", "Mariana snailfish"],
];
export function Dive({
  store,
  select,
}: {
  store: Store;
  select: (id: number, panel?: string) => void;
}) {
  const [d, D] = useState(
      Math.min(11000, Math.max(0, +store.read("progress:90") || 12)),
    ),
    [night, N] = useState(false),
    [lamp, L] = useState(true),
    [snow, S] = useState(false),
    [picked, P] = useState(+store.read("progress:98") || 0),
    [error, E] = useState(""),
    [film, V] = useState(false);
  const z = d < 200 ? 0 : d < 1000 ? 1 : d < 4000 ? 2 : d < 6000 ? 3 : 4;
  const ids = d > 8336 ? [] : z === 0 && night ? [22, ...local[0]] : local[z];
  const s = subjects.find(
    (s) => s.id === (ids.includes(picked) ? picked : ids[0]),
  );
  const pressure = 1 + d / 10.1;
  const [name, band, title, description, task] = zones[z];
  function pick(i: number) {
    P(i);
    V(false);
    E("");
    store.write("progress:98", String(i));
  }
  function move(n: number) {
    D(n);
    store.write("progress:90", String(n));
    V(false);
    E("");
  }
  async function discover(animal: string) {
    E("Finding " + animal + "…");
    try {
      const a = await api("ocean/search?q=" + encodeURIComponent(animal));
      const match =
        a.find(
          (r: { name: string }) =>
            r.name.toLowerCase() === animal.toLowerCase(),
        ) ||
        a.find((r: { name: string }) =>
          r.name.toLowerCase().includes(animal.toLowerCase()),
        );
      if (!match) throw Error();
      register(match);
      select(match.id);
    } catch {
      E("No matching guide found for " + animal + ". Try another encounter.");
    }
  }
  return (
    <div className="exp expedition">
      <small>Expedition / {band}</small>
      <h2>{name} zone</h2>
      <p>
        Choose a depth, inspect a resident and record an observation. Species
        here represent the wider zone, not a live sighting at the cursor.
      </p>
      <div className="row">
        {zones.map(([n], j) => (
          <button
            key={n}
            className={j === z ? "active" : ""}
            onClick={() => {
              move(depth[j]);
              pick(local[j][0]);
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div
        className="viewport"
        style={{ backgroundImage: "url(/art/" + (s?.id ?? 27) + ".webp)" }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: lamp
              ? "linear-gradient(transparent 40%,#0010229c)"
              : z > 1 || night
                ? "#020916f0"
                : "#04203780",
          }}
        />
        {snow && <div className="snow flakes" />}
        {!lamp && s?.id === 2 && <div className="lure" />}
        {!lamp && s?.id === 22 && <div className="photophores">••••••</div>}
        <strong>{s?.name || "Trench floor"} · Illustration</strong>
        <span>
          {d.toLocaleString()} m　≈ {pressure.toFixed(1)} atm
        </span>
      </div>
      <label>
        Depth
        <input
          aria-label="Depth"
          type="range"
          min="0"
          max="11000"
          value={d}
          onChange={(e) => move(+e.target.value)}
        />
      </label>
      <div className="row">
        {z < 2 && (
          <button
            onClick={() => {
              N(!night);
              pick(night ? local[z][0] : z === 0 ? 22 : 23);
            }}
          >
            {night ? "Daylight" : "Night dive"}
          </button>
        )}
        <button onClick={() => L(!lamp)}>Lamp {lamp ? "on" : "off"}</button>
        <button className={snow ? "active" : ""} onClick={() => S(!snow)}>
          Marine snow
        </button>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <p className="mission">{task}</p>
      {night && z < 2 && (
        <p>
          After sunset some lanternfish move closer to the surface. Many animals
          stay behind, so migration does not empty the twilight zone.
        </p>
      )}
      <h3>Residents to investigate</h3>
      <div className="encounters">
        {ids.map((i) => (
          <button key={i} onClick={() => pick(i)} aria-pressed={s?.id === i}>
            <img src={"/art/" + i + ".webp"} alt="" />
            {subjects.find((x) => x.id === i)?.name}
          </button>
        ))}
      </div>
      {s ? (
        <>
          <h3>{s.name}</h3>
          <i>{s.latin}</i>
          <p>{s.hook}</p>
          {s.pins.slice(0, 3).map(([, , h, p]) => (
            <details key={h}>
              <summary>{h}</summary>
              <p>{p}</p>
            </details>
          ))}
          <MoreLife key={s.id} s={s} />
          <div className="row">
            <button className="primary" onClick={() => select(s.id)}>
              Full guide
            </button>
            <button onClick={() => V(!film)}>
              {film ? "Close gallery" : "Photos & footage"}
            </button>
            <button onClick={() => select(s.id, "model")}>3D viewer</button>
            <button onClick={() => select(s.id, "records")}>
              Observations
            </button>
            <button onClick={() => select(s.id, "papers")}>Research</button>
          </div>
          {film && <FieldMedia s={s} chapter={0} title={name} />}
        </>
      ) : (
        <p>
          Below the deepest confirmed fish sightings, look for amphipods. These
          small crustaceans can gather around sinking carrion.
        </p>
      )}
      <h3>More from this zone</h3>
      <div className="row">
        {guests[z]
          .filter((x) => d <= 8336 || !x.includes("snailfish"))
          .map((x) => (
            <button key={x} onClick={() => discover(x)}>
              {x}
            </button>
          ))}
      </div>
      <p role="status">{error}</p>
      <details>
        <summary>How does pressure change?</summary>
        <p>
          A flexible litre of gas would occupy roughly{" "}
          {(1000 / pressure).toFixed(2)} mL at this pressure under an ideal
          constant-temperature approximation. Water-rich tissue compresses far
          less. Actual gas behaviour differs at great depths.
        </p>
      </details>
      <label>
        Expedition notebook · {store.status}
        <textarea
          maxLength={38000}
          value={store.read("note:90")}
          onChange={(e) => store.write("note:90", e.target.value)}
        />
      </label>
      <button
        onClick={() =>
          store.write(
            "note:90",
            (
              store.read("note:90") +
              "\n" +
              name +
              " · " +
              d +
              " m · " +
              pressure.toFixed(1) +
              " atm · " +
              (s?.name || "Trench floor") +
              "\n"
            ).slice(0, 38000),
          )
        }
      >
        Log encounter
      </button>
      <p className="sub">
        Depth boundaries are approximate. Ocean zonation follows NOAA Ocean
        Exploration. Pressure and light are simulated.
      </p>
    </div>
  );
}
