import { useState, useEffect, lazy, Suspense } from "react";
import { api } from "./sync";
import { models } from "./Home";
import { Further } from "./Online";
import { Research } from "./Research";
import { pages } from "./Reading";
import type { Subject } from "./subjects";
import type { Store } from "./sync";
import { FieldMedia } from "./FieldMedia";
const Model = lazy(() => import("./Model")),
  Gallery = lazy(() => import("./Gallery"));
export function Viewer({ s }: { s: Subject }) {
  const own = models.includes(s.id);
  const [external, E] = useState(!own);
  return (
    <div className="showcase">
      <small>Model studio · {s.name}</small>
      <div className="row">
        {own && (
          <button
            className={!external ? "active" : ""}
            onClick={() => E(false)}
          >
            Animated anatomy
          </button>
        )}
        <button className={external ? "active" : ""} onClick={() => E(true)}>
          Sketchfab models
        </button>
      </div>
      {external ? (
        <Further s={s} initial="models" />
      ) : (
        <Suspense fallback="Opening model…">
          {s.id === 0 ? <Model /> : <Gallery s={s} />}
        </Suspense>
      )}
    </div>
  );
}
export function Evidence({
  s,
  store,
  ai,
}: {
  s: Subject;
  store?: Store;
  ai?: boolean;
}) {
  const [q, Q] = useState(s.name);
  return (
    <>
      <input
        aria-label="Search studies"
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      <Research q={q} search={Q} store={store} ai={!!ai} />
    </>
  );
}
export function Observations({ s }: { s: Subject }) {
  const [data, D] = useState<any>(),
    [query, Q] = useState(s.id < 1001 ? s.latin : s.name),
    [term, T] = useState(query);
  useEffect(() => {
    let active = true;
    D(undefined);
    api("ocean/observations?q=" + encodeURIComponent(term))
      .then((v) => active && D(v))
      .catch(() => active && D({ records: [], error: true }));
    return () => {
      active = false;
    };
  }, [term]);
  return (
    <div>
      <small>OBIS · Marine occurrence records</small>
      <h2>Where has it been observed?</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) T(query.trim());
        }}
      >
        <input
          value={query}
          aria-label="Scientific name"
          onChange={(e) => Q(e.target.value)}
        />
        <button>Look up scientific name</button>
      </form>
      {!data ? (
        <p>Checking the Ocean Biodiversity Information System…</p>
      ) : !data.records.length ? (
        <p>
          {data.error
            ? "OBIS unavailable. Try again later."
            : "No coordinates found. Try the scientific name."}
        </p>
      ) : (
        <>
          <h3>{data.total.toLocaleString()} matching records</h3>
          <p>
            First {data.records.length} georeferenced observations. These
            locations reflect sampling effort and do not establish the limits of
            the species’ range.
          </p>
          <div className="observations">
            {data.records.map((x: any, j: number) => (
              <details key={j}>
                <summary>
                  {x.place || "At sea"} · {x.year || "Date unknown"} ·{" "}
                  {x.lat.toFixed(2)}°, {x.lng.toFixed(2)}°
                </summary>
                <p>
                  Sampling depth ·{" "}
                  {x.depth != null ? x.depth + " m" : "Unreported"}
                </p>
                <p className="sub">OBIS dataset · {x.dataset}</p>
              </details>
            ))}
          </div>
        </>
      )}
      <Further s={s} initial="taxonomy" />
    </div>
  );
}
export function Film({ s }: { s: Subject }) {
  return (
    <>
      <h2>{s.name}</h2>
      <FieldMedia s={s} chapter={0} title={s.name} />
      <Further s={s} initial="video" />
    </>
  );
}
export function MoreLife({ s }: { s: Subject }) {
  const [part, P] = useState(""),
    [text, T] = useState(""),
    [busy, B] = useState(false);
  const sections = [
    "Anatomy",
    "Habitat",
    "Feeding",
    "Behaviour",
    "Life cycle",
    "Conservation",
  ];
  const tests = [
    /description|anatom|physiology|morpholog|characteristics|appearance/i,
    /distribution|habitat|range|geograph|occurrence/i,
    /feeding|food|prey|diet|predation|foraging/i,
    /behavio|migration|ecology|movement|social/i,
    /life cycle|reproduction|breed|growth|life history|develop/i,
    /threat|conservation|protection|endanger|status/i,
  ];
  useEffect(() => {
    if (!part) return;
    let live = true;
    B(true);
    T("");
    const name = pages[s.id] || s.name;
    const get =
      s.id >= 1001
        ? Promise.resolve(s)
        : api("ocean/topic?q=" + encodeURIComponent(name));
    get
      .then((v) => {
        if (!live) return;
        const pattern = tests[sections.indexOf(part)];
        let matches = v.chapters.filter(([heading]: string[]) =>
          pattern.test(heading),
        );
        if (!matches.length)
          matches = v.chapters
            .flatMap(([h, ...p]: string[]) =>
              p.filter((t) => pattern.test(t)).map((t) => [h, t]),
            )
            .slice(0, 4);
        T(
          matches
            .map(([h, ...p]: string[]) => [h, ...p].join("\n\n"))
            .join("\n\n") ||
            "This article has no matching section. Try a related paper under Research.",
        );
      })
      .catch(
        () =>
          live &&
          T(
            "Could not retrieve this section. The bundled guide remains available.",
          ),
      )
      .finally(() => live && B(false));
    return () => {
      live = false;
    };
  }, [s, part]);
  return (
    <div className="topics">
      <div className="row">
        {sections.map((a) => (
          <button
            key={a}
            className={part === a ? "active" : ""}
            onClick={() => P(a === part ? "" : a)}
          >
            {a}
          </button>
        ))}
      </div>
      {part && (
        <>
          <h3>{part}</h3>
          <p style={{ whiteSpace: "pre-line" }}>
            {busy ? "Reading article…" : text}
          </p>
          <p className="sub">
            Wikipedia contributors · {pages[s.id] || s.name} · CC BY-SA 4.0 ·
            Selected sections
          </p>
          <button onClick={() => P("")}>Collapse</button>
        </>
      )}
    </div>
  );
}
