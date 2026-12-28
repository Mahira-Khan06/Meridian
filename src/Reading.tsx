const cache = new Map<string, string[][]>();
import { useEffect, useState } from "react";
import type { Subject } from "./subjects";
export const pages: Record<number, string> = {
  0: "Green_sea_turtle",
  1: "Jellyfish",
  2: "Humpback_anglerfish",
  5: "Giant_oceanic_manta_ray",
  6: "Whale_shark",
  7: "Common_octopus",
  8: "Seahorse",
  9: "Common_bottlenose_dolphin",
  10: "Clownfish",
  11: "Humpback_whale",
  12: "Macrocystis_pyrifera",
  20: "Sea_cucumber",
  21: "Pseudoliparis_(fish)",
  22: "Lanternfish",
  23: "Vampire_squid",
  24: "Ocean_current",
  25: "Ammonoidea",
  26: "Coral_bleaching",
};
export function Reading({ s }: { s: Subject }) {
  const [parts, set] = useState<string[][]>([]),
    [error, E] = useState(false),
    [attempt, A] = useState(0),
    [chosen, C] = useState(-1);
  const page = pages[s.id];
  useEffect(() => {
    if (cache.has(page)) {
      set(cache.get(page)!);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    let live = true;
    E(false);
    fetch(
      "https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&titles=" +
        page +
        "&redirects=1&explaintext=1&origin=*",
      { signal: ctrl.signal, referrerPolicy: "no-referrer" },
    )
      .then((r) => r.json())
      .then((data) => {
        const raw = Object.values<{ extract: string }>(data.query.pages)[0]
          .extract;
        const sections: string[][] = [["Overview"]];
        for (const line of raw
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean)) {
          const h = line.match(/^=+\s*(.*?)\s*=+$/);
          if (h) {
            if (
              /^(see also|references|notes|external links|further reading|bibliography|citations)$/i.test(
                h[1],
              )
            )
              break;
            sections.push([h[1]]);
          } else sections.at(-1)!.push(line);
        }
        const result = sections.filter((x) => x.length > 1);
        if (!result.length) throw Error();
        cache.set(page, result);
        if (live) set(result);
      })
      .catch(() => {
        if (live) E(true);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      live = false;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [page, attempt]);
  return (
    <section className="reading">
      <small>In-depth reading · {s.name}</small>
      {error ? (
        <p>
          Article unavailable. Your illustrated chapters still work.{" "}
          <button onClick={() => A(attempt + 1)}>Retry</button>
        </p>
      ) : !parts.length ? (
        <p>Fetching sections from Wikipedia…</p>
      ) : (
        <>
          <select
            aria-label="Article section"
            value={chosen}
            onChange={(e) => C(+e.target.value)}
          >
            <option value={-1}>Choose from {parts.length} sections</option>
            {parts.map(([h], i) => (
              <option key={i} value={i}>
                {h}
              </option>
            ))}
          </select>
          <div className="row">
            {parts
              .map(([h], i) => ({ h, i }))
              .filter((x) =>
                /diet|feed|ecology|reproduction|behav|life cycle|habitat|anatomy|biology|distribution/i.test(
                  x.h,
                ),
              )
              .slice(0, 5)
              .map(({ h, i }) => (
                <button key={i} onClick={() => C(i)}>
                  {h}
                </button>
              ))}
          </div>
          {chosen >= 0 && (
            <>
              <h3>{parts[chosen][0]}</h3>
              {parts[chosen].slice(1).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <button onClick={() => C(-1)}>Collapse reading</button>
            </>
          )}
        </>
      )}
      <p className="sub">
        <a
          href={"https://en.wikipedia.org/wiki/" + page}
          target="_blank"
          rel="noreferrer"
        >
          Wikipedia contributors · {page.replaceAll("_", " ")}
        </a>{" "}
        ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>{" "}
        · Text regrouped by section.
      </p>
    </section>
  );
}
