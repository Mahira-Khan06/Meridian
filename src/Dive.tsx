import { useState } from "react";
import type { Store } from "./sync";
import { subjects } from "./subjects";
const names = ["Sunlight", "Twilight", "Midnight", "Abyssal", "Hadal"];
const stops = [12, 500, 1200, 4300, 7200];
const tips = [
  "Compare the reef in daylight and darkness. Many lanternfish travel toward the surface after sunset.",
  "Change the time of day. Many lanternfish leave this layer at night. Switch off the lamp to look for light organs.",
  "Try switching off the lamp. A tiny light near the jaws can attract prey in darkness.",
  "Sinking organic debris feeds animals on the abyssal plain. Use the lamp to look for a sediment feeder.",
  "Compare the pressure here with the surface. A gas-filled chamber would compress dramatically. A water-rich animal faces a different challenge inside its cells.",
];
export function Dive({
  store,
  select,
}: {
  store: Store;
  select: (id: number) => void;
}) {
  const [d, D] = useState(Number(store.read("progress:90") || 12)),
    [night, N] = useState(false),
    [lamp, L] = useState(true),
    [ping, P] = useState(false),
    [scan, S] = useState(false),
    [snow, A] = useState(false);
  const z = d < 200 ? 0 : d < 1000 ? 1 : d < 4000 ? 2 : d < 6000 ? 3 : 4;
  const id = d > 8250 ? null : [night ? 22 : 0, night ? 23 : 22, 2, 20, 21][z];
  const s = subjects.find((a) => a.id === id),
    p = 1 + d / 10.1,
    dark = z >= 2 || night || z === 1;
  function move(v: number) {
    D(v);
    store.write("progress:90", String(v));
    P(false);
    S(false);
  }
  return (
    <div className="exp">
      <small>Virtual expedition · {store.status}</small>
      <h2>{names[z]} zone</h2>
      <div className="row">
        {names.map((n, i) => (
          <button
            className={i === z ? "active" : ""}
            key={n}
            onClick={() => move(stops[i])}
          >
            {n}
          </button>
        ))}
      </div>
      <div
        className="viewport"
        style={{ backgroundImage: "url(/art/" + (id ?? 27) + ".webp)" }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: lamp
              ? "radial-gradient(circle at 57% 44%,transparent 14%,#00102285 70%)"
              : dark
                ? "#000713f2"
                : "#00112e40",
          }}
        />
        {snow && <div className="snow flakes" />}
        {ping && <div className="pulse" />}
        {!lamp && id === 2 && <div className="lure" />}
        {!lamp && id === 22 && <div className="photophores">••••••</div>}
        {ping && (
          <strong>
            {s ? "Echo detected · scan to identify" : "No target in this scene"}
          </strong>
        )}
        <span>
          {d.toLocaleString()} m　 ≈ {p.toFixed(1)} atm
        </span>
      </div>
      <label>
        Depth · {d.toLocaleString()} m
        <input
          type="range"
          min="0"
          max="11000"
          value={d}
          onChange={(e) => move(+e.target.value)}
        />
      </label>
      <div className="row">
        <button
          onClick={() => {
            N(!night);
            S(false);
            P(false);
          }}
        >
          {night ? "Switch to day" : "Switch to night"}
        </button>
        <button onClick={() => L(!lamp)}>Lamp {lamp ? "on" : "off"}</button>
        <button onClick={() => P(!ping)}>Sonar</button>
        <button onClick={() => A(!snow)}>
          Marine snow {snow ? "on" : "off"}
        </button>
        <button className="primary" onClick={() => S(true)}>
          Scan
        </button>
      </div>
      {scan && s ? (
        <section>
          <h3>{s.name}</h3>
          <p>{s.hook}</p>
          <button onClick={() => select(s.id)}>Open guide</button>
        </section>
      ) : (
        <p>
          {!s
            ? "No fish encounter scripted this deep. Return to 7,200 m to investigate the snailfish."
            : tips[z]}
        </p>
      )}
      <details>
        <summary>Experiment · Compress a gas bubble</summary>
        <p>
          Imagine a flexible 1 litre balloon at the surface. At constant
          temperature its idealized volume here is {(1000 / p).toFixed(2)} mL.
          Move the depth slider and compare.
        </p>
        <div
          style={{
            borderRadius: "50%",
            width: 100 * Math.cbrt(1 / p),
            aspectRatio: "1",
            background: "#84dcef",
          }}
        />
        <p className="sub">
          Boyle’s law illustration. Real gas behaviour at extreme pressure
          differs. The bubble shrinks in proportion to its modelled volume.
        </p>
      </details>
      <label>
        Expedition notebook
        <textarea
          style={{ minHeight: 105 }}
          value={store.read("note:90")}
          onChange={(e) => store.write("note:90", e.target.value)}
          maxLength={38000}
        />
      </label>
      <button
        onClick={() =>
          store.write(
            "note:90",
            (
              store.read("note:90") +
              "\n" +
              d +
              " m · " +
              names[z] +
              " · " +
              p.toFixed(1) +
              " atm · " +
              (scan && s ? s.name : "Observation") +
              "\n"
            ).slice(0, 38000),
          )
        }
      >
        Log conditions
      </button>
      <p className="sub">
        Illustrative encounters across habitats. The sensor estimates pressure.
        Sonar and lighting are simulated. Depth and the notebook sync with your
        account.{" "}
        <a
          target="_blank"
          rel="noreferrer"
          href="https://oceanservice.noaa.gov/facts/pressure.html"
        >
          NOAA pressure guide
        </a>
      </p>
    </div>
  );
}
