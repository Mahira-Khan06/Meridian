import { useEffect, useState } from "react";
import { pages } from "./Reading";
import type { Subject } from "./subjects";
type Item = {
  title: string;
  type: string;
  leadImage?: boolean;
  showInGallery: boolean;
  caption?: { text: string };
  srcset?: { src: string }[];
  sources?: { url: string; mime: string }[];
};
const cache = new Map<string, Item[]>();
function mediaUrl(x: Item) {
  const u =
    x.type === "video"
      ? x.sources?.find(
          (a) => a.mime === "video/webm" || a.mime === "video/mp4",
        )?.url
      : x.srcset?.at(-1)?.src;
  if (!u) return "";
  const url = new URL(u, "https://en.wikipedia.org");
  return url.protocol === "https:" &&
    /^(thumb|upload|transcodes)\.wikimedia\.org$/.test(url.hostname)
    ? url.href
    : "";
}
export function FieldMedia({
  s,
  chapter,
  title,
}: {
  s: Subject;
  chapter: number;
  title: string;
}) {
  const page = pages[s.id] || s.name.replaceAll(" ", "_");
  const [items, set] = useState<Item[]>(cache.get(page) || []),
    [index, choose] = useState(0),
    [film, play] = useState(false),
    [failed, fail] = useState(false);
  useEffect(() => {
    if (cache.has(page)) return;
    const ctrl = new AbortController();
    fetch(
      "https://en.wikipedia.org/api/rest_v1/page/media-list/" +
        encodeURIComponent(page),
      { signal: ctrl.signal, referrerPolicy: "no-referrer" },
    )
      .then((r) => r.json())
      .then(({ items }) => {
        const list: Item[] = items.filter(
          (x: Item) =>
            x.showInGallery && (x.leadImage || x.caption?.text) && mediaUrl(x),
        );
        cache.set(page, list);
        set(list);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [page]);
  const terms =
    s.id === 0
      ? [
          "scutes",
          "carapace",
          "surface",
          "grazing",
          "hatchling",
          "tracked",
          "laying",
          "entangled",
          "measurements",
        ][chapter]
      : title
          .toLowerCase()
          .split(" ")
          .find((w) => w.length >= 5);
  const photos = items.filter((x) => x.type === "image");
  const first =
    terms && photos.find((x) => x.caption?.text.toLowerCase().includes(terms));
  if (first) photos.unshift(...photos.splice(photos.indexOf(first), 1));
  const video = items.find((x) => x.type === "video");
  const current = film ? video : photos[index];
  const caption = current?.caption?.text || s.name;
  function change(n: number, v = false) {
    fail(false);
    choose(n);
    play(v);
  }
  return (
    <figure className="fieldPhoto">
      {!current || failed ? (
        s.id < 1001 ? (
          <img src={"/art/" + s.id + ".webp"} alt={s.name} />
        ) : s.photo ? (
          <img
            src={s.photo}
            alt={s.name}
            onError={(e) => (e.currentTarget.hidden = true)}
          />
        ) : null
      ) : film ? (
        <video
          aria-label={caption}
          src={mediaUrl(current)}
          onError={() => fail(true)}
          controls
          autoPlay
          muted
          playsInline
          loop
        />
      ) : (
        <img
          src={mediaUrl(current)}
          alt={caption}
          referrerPolicy="no-referrer"
          onError={() => fail(true)}
        />
      )}
      <figcaption>
        {failed || !current
          ? s.id < 1001
            ? "Illustration · " + s.name
            : "Wikipedia · " + s.name
          : caption}
        {current && (
          <>
            {" "}
            ·{" "}
            <a
              href={
                "https://en.wikipedia.org/wiki/" +
                encodeURIComponent(current.title)
              }
              target="_blank"
              rel="noreferrer"
            >
              {failed ? "Open original" : "Credit & licence"}
            </a>
          </>
        )}
      </figcaption>
      {items.length > 0 && (
        <div className="photoTools">
          {photos.length > 1 && (
            <>
              <button
                aria-label="Previous photo"
                onClick={() =>
                  change((index + photos.length - 1) % photos.length)
                }
              >
                ←
              </button>
              <span>
                {index + 1} / {photos.length}
              </span>
              <button
                aria-label="Next photo"
                onClick={() => change((index + 1) % photos.length)}
              >
                →
              </button>
            </>
          )}
          {video && (
            <button onClick={() => change(index, !film)}>
              {film ? "Back to photos" : "▷ Watch footage"}
            </button>
          )}
        </div>
      )}
    </figure>
  );
}
