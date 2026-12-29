import { useEffect, useState } from "react";
import { subjects, type Subject } from "./subjects";
import { api, type Store } from "./sync";
import { pages } from "./Reading";
type Meta = Pick<Subject, "id" | "name" | "photo" | "hook">;
export const picture = (s: Subject, base = "/art") =>
  s.id >= 1001 ? s.photo || "/art/27.webp" : base + "/" + s.id + ".webp";
export function register(m: Meta) {
  if (
    !Number.isSafeInteger(m.id) ||
    m.id < 1001 ||
    typeof m.name !== "string" ||
    subjects.some((s) => s.id === m.id)
  )
    return;
  const photo =
    typeof m.photo === "string" &&
    /^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(m.photo)
      ? m.photo
      : undefined;
  subjects.push({
    id: m.id,
    name: m.name,
    hook: String(m.hook || "Wikipedia"),
    photo,
    depth: -1,
    zone: "Online field guide",
    pins: [],
    latin: "Wikipedia contributors",
    chapters: [],
    sources: [
      ["Wikipedia", "https://en.wikipedia.org/?curid=" + (m.id - 1000)],
    ],
  });
}
export function restore(store: Store) {
  for (const { k, v } of Object.values(store.values)) {
    if (k.startsWith("topic:"))
      try {
        const m = JSON.parse(v);
        if (k === "topic:" + m.id) register(m);
      } catch {}
  }
}
export function remember(store: Store, id: number) {
  const s = subjects.find((x) => x.id === id);
  if (s && id >= 1001)
    store.write(
      "topic:" + id,
      JSON.stringify({ id, name: s.name, hook: s.hook, photo: s.photo }),
    );
}
export function useArticle(s: Subject, store: Store, active: boolean) {
  const [state, change] = useState(""),
    [retry, R] = useState(0);
  useEffect(() => {
    if (!active || s.id < 1001 || s.chapters.length) return;
    let live = true;
    change("loading");
    api("ocean/guide?q=" + s.id)
      .then((data) => {
        if (live) {
          Object.assign(s, data);
          remember(store, s.id);
          change("ready");
        }
      })
      .catch(() => {
        if (live) change("error");
      });
    return () => {
      live = false;
    };
  }, [s, active, retry]);
  return s.id >= 1001 && !s.chapters.length ? (
    <>
      <h2>{s.name}</h2>
      {state === "error" ? (
        <>
          <p>Article unavailable. Try again or open the original.</p>
          <button onClick={() => R(retry + 1)}>Retry</button>{" "}
          <a href={s.sources[0][1]} target="_blank" rel="noreferrer">
            Wikipedia
          </a>
        </>
      ) : (
        <p>Loading field guide…</p>
      )}
    </>
  ) : null;
}
export function OnlineSearch({
  q,
  go,
}: {
  q: string;
  go: (n: number) => void;
}) {
  const [hits, H] = useState<Meta[]>([]),
    [msg, M] = useState("");
  useEffect(() => {
    let live = true;
    H([]);
    M("");
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      M("Searching marine articles…");
      api("ocean/search?q=" + encodeURIComponent(q.trim()))
        .then((a: Meta[]) => {
          if (live) {
            H(a);
            M(
              a.length
                ? "Marine articles · Wikipedia"
                : "No online results. Try a scientific name.",
            );
          }
        })
        .catch(() => {
          if (live) M("Online search unavailable. Try again shortly.");
        });
    }, 600);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q]);
  return (
    <section className="online">
      <p aria-live="polite">{msg}</p>
      {hits.map((m) => (
        <button
          key={m.id}
          onClick={() => {
            const built = subjects.find(
              (x) =>
                x.id < 1001 &&
                [x.name, x.latin, pages[x.id]?.replaceAll("_", " ")].some(
                  (y) => y?.toLowerCase() === m.name.toLowerCase(),
                ),
            );
            if (!built) register(m);
            go(built?.id ?? m.id);
          }}
        >
          {m.photo && (
            <img
              referrerPolicy="no-referrer"
              src={m.photo}
              loading="lazy"
              alt=""
            />
          )}
          <span>
            <strong>{m.name}</strong>
            <br />
            {m.hook}
          </span>
        </button>
      ))}
    </section>
  );
}
type RecordItem = {
  thumb?: string;
  id: string;
  name: string;
  by?: string;
  path?: string;
};
export function Further({ s, initial = "" }: { s: Subject; initial?: string }) {
  const [kind, K] = useState(initial),
    [list, L] = useState<RecordItem[]>([]),
    [choice, C] = useState(""),
    [msg, M] = useState("");
  const term = kind === "taxonomy" && s.id < 1001 ? s.latin : s.name;
  useEffect(() => {
    if (!kind) return;
    let live = true;
    M("Looking up " + term + "…");
    L([]);
    C("");
    api("ocean/" + kind + "?q=" + encodeURIComponent(term))
      .then((items: RecordItem[]) => {
        if (live) {
          L(items);
          if (kind === "models" && items.length) C(items[0].id);
          M(
            items.length
              ? ""
              : kind === "video"
                ? "Use YouTube search or configure a YouTube API key."
                : "No exact result available.",
          );
        }
      })
      .catch(() => {
        if (live) M("Source unavailable. Try the direct link.");
      });
    return () => {
      live = false;
    };
  }, [kind, term]);
  return (
    <div className="further">
      <h3>
        {kind === "models"
          ? "Community models"
          : kind === "video"
            ? "Video lessons"
            : "Explore further"}
      </h3>
      <div className="row">
        {[
          ["taxonomy", "WoRMS taxonomy"],
          ["video", "Video lessons"],
          ["models", "Community 3D"],
        ].map(([k, n]) => (
          <button
            key={k}
            className={kind === k ? "active" : ""}
            onClick={() => K(kind === k ? "" : k)}
          >
            {n}
          </button>
        ))}
      </div>
      {kind && (
        <>
          <p className="sub">
            {msg ||
              (kind === "models"
                ? "Sketchfab community models vary in scientific accuracy."
                : kind === "video"
                  ? "YouTube · external lessons"
                  : "World Register of Marine Species")}
          </p>
          {choice && kind !== "taxonomy" && (
            <iframe
              title="External lesson"
              allowFullScreen
              src={
                kind === "video"
                  ? "https://www.youtube-nocookie.com/embed/" + choice
                  : "https://sketchfab.com/models/" + choice + "/embed"
              }
            />
          )}
          {list.map((x) =>
            kind === "taxonomy" ? (
              <a
                className="source"
                target="_blank"
                rel="noreferrer"
                key={x.id}
                href={
                  "https://www.marinespecies.org/aphia.php?p=taxdetails&id=" +
                  x.id
                }
              >
                {x.name} · {x.path}
              </a>
            ) : (
              <button key={x.id} className="source" onClick={() => C(x.id)}>
                {x.thumb && kind === "models" && (
                  <img width="112" loading="lazy" alt="" src={x.thumb} />
                )}{" "}
                {x.name} · {x.by}
              </button>
            ),
          )}
          <p>
            <a
              target="_blank"
              rel="noreferrer"
              href={
                kind === "taxonomy"
                  ? "https://www.marinespecies.org/aphia.php?p=taxlist&tName=" +
                    encodeURIComponent(term)
                  : kind === "video"
                    ? "https://www.youtube.com/results?search_query=" +
                      encodeURIComponent(term + " marine biology")
                    : "https://sketchfab.com/search?type=models&q=" +
                      encodeURIComponent(term)
              }
            >
              Search{" "}
              {kind === "taxonomy"
                ? "WoRMS"
                : kind === "video"
                  ? "YouTube"
                  : "Sketchfab"}{" "}
              ↗
            </a>
          </p>
        </>
      )}
    </div>
  );
}

export function Catalogue3D() {
  const [id, setId] = useState(6);
  const options = subjects.filter((s) =>
    [6, 11, 9, 8, 10, 23, 2, 20, 25, 22, 12, 21].includes(s.id),
  );
  return (
    <section>
      <h2>More animals in 3D</h2>
      <label>
        Browse Sketchfab by subject{" "}
        <select value={id} onChange={(e) => setId(Number(e.target.value))}>
          {options.map((s) => (
            <option value={s.id} key={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <Further
        key={id}
        initial="models"
        s={options.find((s) => s.id === id)!}
      />
    </section>
  );
}
