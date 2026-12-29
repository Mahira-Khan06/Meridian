import { useRef, useState } from "react";
import { api, type Store } from "./sync";
import {
  profiles,
  media,
  categories,
  intros,
  depths,
  zones,
  ranges,
  labels,
} from "./profiles";
import "./science.css";
import "./species.css";
const refs: Record<number, string> = {
  2: "https://www.mbari.org/news/researchers-solve-mystery-of-deep-sea-fish-with-tubular-eyes-and-transparent-head/",
  6: "https://www.mbari.org/animal/sea-pig/",
  8: "https://www.nature.com/articles/s41559-019-0864-8",
  10: "https://www.fisheries.noaa.gov/species/vaquita",
  11: "https://www.fisheries.noaa.gov/species/north-atlantic-right-whale",
  12: "https://www.fisheries.noaa.gov/species/hawaiian-monk-seal",
};
function Profile({ i }: { i: number }) {
  const [name, latin, about, ...body] = profiles[i],
    [slug, pic] = media[i];
  const file = pic.split("/").at(pic.includes("/thumb/") ? -2 : -1)!;
  const [failed, F] = useState(0),
    [text, T] = useState<string[][]>([]),
    [msg, M] = useState("");
  async function load() {
    M("Reading…");
    try {
      const data = await api(
        "ocean/topic?q=" + encodeURIComponent(decodeURIComponent(slug)),
      );
      T(data.chapters);
      M("");
    } catch {
      M("Article unavailable. Try again later.");
    }
  }
  return (
    <article className="monograph">
      <header>
        <h2>{name}</h2>
        <em>{latin}</em>
      </header>
      <figure>
        {failed > 1 ? (
          <p>Photograph unavailable. The image credit opens the original.</p>
        ) : (
          <img
            alt={name}
            src={failed ? pic : "/api/ocean/photo?q=" + i}
            onError={() => F((f) => f + 1)}
          />
        )}
        <figcaption>
          <a
            target="_blank"
            rel="noreferrer"
            href={"https://commons.wikimedia.org/wiki/File:" + file}
          >
            Image credit & licence ↗
          </a>
        </figcaption>
      </figure>
      <p className="lead">{about}</p>
      {body.map((p, k) => (
        <section key={k}>
          <h3>
            {labels[k] ||
              (i < 13
                ? "Threats & recovery"
                : i < 16
                  ? "Record of extinction"
                  : "What remains unknown")}
          </h3>
          <p>{p}</p>
        </section>
      ))}
      <footer>
        <a
          href={"https://en.wikipedia.org/wiki/" + slug}
          target="_blank"
          rel="noreferrer"
        >
          Species reference ↗
        </a>
        {refs[i] && (
          <a href={refs[i]} target="_blank" rel="noreferrer">
            Research source ↗
          </a>
        )}
      </footer>
      <details
        onToggle={(e) => {
          if (e.currentTarget.open && !text.length && msg !== "Reading…")
            load();
        }}
      >
        <summary>Further reading · {name}</summary>
        {msg}
        <small>
          Wikipedia contributors ·{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 4.0
          </a>{" "}
          · regrouped by section
        </small>
        {text.map(([h, ...p], j) => (
          <section key={j}>
            <h3>{h}</h3>
            {p.map((v, n) => (
              <p key={n}>{v}</p>
            ))}
          </section>
        ))}
      </details>
    </article>
  );
}
export function Species({
  store,
  deep = false,
}: {
  store?: Store;
  deep?: boolean;
}) {
  const key = deep ? "progress:97" : "progress:96";
  const saved = Number(store?.read(key));
  const [i, I] = useState(
    Number.isInteger(saved) &&
      saved >= (deep ? 0 : 10) &&
      saved < (deep ? 10 : 22)
      ? saved
      : deep
        ? 0
        : 10,
  );
  const group = deep ? Math.floor(i / 2) : Math.floor((i - 10) / 3);
  const first = deep ? group * 2 : 10 + 3 * group;
  const top = useRef<HTMLDivElement>(null);
  function move(n: number) {
    I(n);
    store?.write(key, String(n));
    requestAnimationFrame(() => {
      const d = top.current?.closest("dialog");
      if (d) d.scrollTop = 0;
      else top.current?.scrollIntoView({ block: "start" });
    });
  }
  const metres = depths[i]?.toLocaleString("en-US");
  return (
    <div className="species" ref={top}>
      <small>
        Meridian &nbsp; / &nbsp;{" "}
        {deep ? "Depth study" : "Conservation & discovery"}
      </small>
      <h2>{deep ? "Explore the deep" : "Endangered Species"}</h2>
      <nav aria-label={deep ? "Ocean zones" : "Collections"}>
        {(deep ? zones : categories).map((v, j) => (
          <button
            key={v}
            aria-pressed={group === j}
            onClick={() => move(deep ? j * 2 : 10 + j * 3)}
          >
            {v}
          </button>
        ))}
      </nav>
      {deep ? (
        <p className="zoneLine">
          {ranges[group]} &nbsp; · &nbsp; Example depth{" "}
          <strong>{metres} m</strong>
        </p>
      ) : (
        <p>{intros[group]}</p>
      )}
      <div className="speciesIndex">
        {profiles.slice(first, first + (deep ? 2 : 3)).map(([v], j) => (
          <button
            key={v}
            aria-pressed={first + j === i}
            onClick={() => move(first + j)}
          >
            {v}
          </button>
        ))}
      </div>
      <Profile key={i} i={i} />
      <div className="readerEnds">
        {i > (deep ? 0 : 10) && (
          <button onClick={() => move(i - 1)}>← {profiles[i - 1][0]}</button>
        )}
        {i < (deep ? 9 : 21) && (
          <button className="primary" onClick={() => move(i + 1)}>
            {deep ? depths[i + 1].toLocaleString("en-US") + " m · " : ""}
            {profiles[i + 1][0]} →
          </button>
        )}
      </div>
      {store && (
        <details>
          <summary>
            {deep ? "Depth study notes" : "Collection notes"} · {store.status}
          </summary>
          <textarea
            aria-label="Study notes"
            maxLength={38000}
            value={store.read(deep ? "note:90" : "note:97")}
            onChange={(e) =>
              store.write(deep ? "note:90" : "note:97", e.target.value)
            }
          />
        </details>
      )}
    </div>
  );
}
