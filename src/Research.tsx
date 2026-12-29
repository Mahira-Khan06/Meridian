import { useEffect, useRef, useState } from "react";
import { Robot, useVoice } from "./Robot";
import { api, type Store } from "./sync";
import "./research.css";
type Paper = {
  id: string;
  title: string;
  authors: string;
  abstract: string;
  year: string;
  journal: string;
  doi: string;
};
type Body = {
  archiveVersion?: boolean;
  parts: string[][];
  license: string;
  rights: string;
};
const source = (kind: string, q: string) =>
  api("ocean/" + kind + "?q=" + encodeURIComponent(q));
export function Research({
  q,
  search,
  store,
  ai,
}: {
  q: string;
  search: (s: string) => void;
  store?: Store;
  ai: boolean;
}) {
  const [papers, set] = useState<Paper[]>([]),
    [msg, M] = useState(""),
    [paper, P] = useState<Paper>(),
    [retry, R] = useState(0);
  const term = q.trim() || "green sea turtle";
  useEffect(() => {
    P(undefined);
    set([]);
    if (term.length < 2) {
      M("Type a marine subject to search.");
      return;
    }
    let live = true;
    M("Searching Europe PMC…");
    const id = setTimeout(
      () =>
        source("papers", term)
          .then((a) => {
            if (live) {
              set(a);
              M(
                a.length
                  ? ""
                  : "No matching open-access studies. Try a shorter species or habitat name.",
              );
            }
          })
          .catch(() => {
            if (live) M("Europe PMC is taking too long. Please retry.");
          }),
      650,
    );
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [term, retry]);
  if (paper)
    return (
      <Notebook
        key={paper.id}
        paper={paper}
        close={() => P(undefined)}
        store={store}
        ai={ai}
      />
    );
  return (
    <div className="research">
      <small>Research · Europe PMC</small>
      <h2>Marine research library</h2>
      <div className="row">
        {[
          "Green sea turtle",
          "Octopus",
          "Coral bleaching",
          "Whale migration",
        ].map((t) => (
          <button key={t} onClick={() => search(t)}>
            {t}
          </button>
        ))}
      </div>
      <p role="status">
        {msg || "Open-access studies for “" + term + "”"}{" "}
        {msg.includes("retry") && (
          <button onClick={() => R(retry + 1)}>Retry</button>
        )}
      </p>
      {papers.map((a, i) => (
        <button
          className="paperCard"
          key={a.id}
          onClick={() => {
            P(a);
            window.scrollTo(0, 0);
          }}
        >
          <span>{String(i + 1).padStart(2, "0")}</span>
          <div>
            <small>
              {a.journal} · {a.year}
            </small>
            <h3>{a.title}</h3>
            <span>
              {a.authors?.slice(0, 95)}
              {a.authors?.length > 95 ? "…" : ""}
            </span>
          </div>
          <span>Read →</span>
        </button>
      ))}
    </div>
  );
}
function paginate(sections: string[][]) {
  const pages: { title: string; text: string }[] = [];
  for (const [title, ...content] of sections) {
    let text = "";
    for (const p of content) {
      let rest = p;
      while (rest.length > 550) {
        let at = rest.lastIndexOf(". ", 550);
        if (at < 210) at = rest.lastIndexOf(" ", 550);
        if (at < 1) at = 549;
        if (text) pages.push({ title, text });
        pages.push({ title, text: rest.slice(0, at + 1) });
        text = "";
        rest = rest.slice(at + 1).trim();
      }
      if (text && text.length + rest.length > 550) {
        pages.push({ title, text });
        text = "";
      }
      text += (text ? "\n\n" : "") + rest;
    }
    if (text) pages.push({ title, text });
  }
  return pages;
}
function Notebook({
  paper,
  close,
  store,
  ai,
}: {
  paper: Paper;
  close: () => void;
  store?: Store;
  ai: boolean;
}) {
  const key = "paper:" + paper.id.slice(3),
    saved = useRef(Number(store?.read(key)) || 0);
  const [data, D] = useState<Body>(),
    [error, E] = useState(false),
    [n, N] = useState(0),
    [direction, F] = useState(1),
    [tries, T] = useState(0),
    [answer, A] = useState(""),
    [busy, B] = useState(false);
  const voice = useVoice(),
    gesture = useRef([0, 0]),
    request = useRef(0);
  useEffect(() => {
    let live = true;
    E(false);
    source("paper", paper.id)
      .then((d) => {
        if (live) {
          D(d);
          if (saved.current > 0)
            N(
              Math.min(
                saved.current,
                paginate([["Abstract", paper.abstract], ...d.parts]).length - 1,
              ),
            );
        }
      })
      .catch(() => {
        if (live) E(true);
      });
    return () => {
      live = false;
      request.current++;
    };
  }, [paper, tries]);
  const pages = paginate([
    ["Abstract", paper.abstract],
    ...(data?.parts || []),
  ]);
  const current = pages[n] || pages[0];
  function turn(j: number) {
    if (j < 0 || j >= pages.length || j === n) return;
    request.current++;
    B(false);
    A("");
    voice.stop();
    F(j > n ? 1 : -1);
    N(j);
    saved.current = j;
    store?.write(key, String(j));
  }
  async function explain() {
    const id = ++request.current;
    B(true);
    voice.stop();
    try {
      const r = await api("ask", {
        paper: paper.id,
        question:
          "Teach this passage in simple language. Explain one important term and what the authors actually observed. Distinguish hypotheses from findings.",
        passage: current.text,
      });
      if (id === request.current) {
        A(r.answer);
        voice.read(r.answer);
      }
    } catch {
      if (id === request.current)
        A(
          "Explanation unavailable. You can still read or listen to this page.",
        );
    } finally {
      if (id === request.current) B(false);
    }
  }
  return (
    <div className="research">
      <button className="link" onClick={close}>
        ← All studies
      </button>
      <div className="studyTitle">
        <small>
          {paper.journal} · {paper.year}
        </small>
        <h2>{paper.title}</h2>
      </div>
      <div className="readerLayout">
        <div>
          <div
            className="spread"
            onTouchStart={(e) =>
              (gesture.current = [e.touches[0].clientX, e.touches[0].clientY])
            }
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - gesture.current[0];
              if (
                Math.abs(dx) > 70 &&
                Math.abs(dx) >
                  Math.abs(e.changedTouches[0].clientY - gesture.current[1])
              )
                turn(n + (dx < 0 ? 1 : -1));
            }}
          >
            <div className="sheet indexSheet">
              <small>Study contents</small>
              <select
                aria-label="Jump to section"
                value={pages.findLastIndex(
                  (p, j) =>
                    j <= n &&
                    p.title === current.title &&
                    pages[j - 1]?.title !== p.title,
                )}
                onChange={(e) => turn(+e.target.value)}
              >
                {pages.map(
                  (p, j) =>
                    pages[j - 1]?.title !== p.title && (
                      <option key={j} value={j}>
                        {p.title}
                      </option>
                    ),
                )}
              </select>
              <p role="status">
                {data
                  ? (data.archiveVersion
                      ? "PMC version 1 · "
                      : "Article text · ") +
                    pages.length +
                    " pages"
                  : error
                    ? "Abstract only · Full text unavailable"
                    : "Abstract ready · Loading article…"}
              </p>
              {error && (
                <button onClick={() => T(tries + 1)}>Retry full text</button>
              )}
              <details>
                <summary>Citation & licence</summary>
                <p>
                  {paper.authors} ({paper.year}). {paper.journal}.{" "}
                  {paper.doi ? "DOI " + paper.doi : ""} · {paper.id}
                </p>
                <p>
                  {data?.rights} CC BY ·{" "}
                  {data?.license || "Europe PMC open-access record"}.
                  Repaginated text. Tables, images, equations in images and
                  references omitted.
                </p>
              </details>
              {store && (
                <label>
                  My notes
                  <textarea
                    aria-label="Paper notes"
                    value={store.read("memo:" + paper.id.slice(3))}
                    onChange={(e) =>
                      store.write("memo:" + paper.id.slice(3), e.target.value)
                    }
                    maxLength={38000}
                    placeholder="Write an observation…"
                  />
                  {store.status}
                </label>
              )}
            </div>
            <div
              key={n}
              className={
                "sheet pageText " + (direction === 1 ? "nextLeaf" : "backLeaf")
              }
            >
              <small>
                {paper.id} · {n + 1}
              </small>
              <h3>{current.title}</h3>
              <p>{current.text}</p>
            </div>
          </div>
          <div className="turns">
            <button disabled={!n} onClick={() => turn(n - 1)}>
              ← Back
            </button>
            <span aria-live="polite">
              {n + 1} / {pages.length}
            </span>
            <button
              disabled={n + 1 >= pages.length}
              onClick={() => turn(n + 1)}
            >
              Next →
            </button>
          </div>
        </div>
        <div className="bookBot">
          <Robot talk={voice.speaking} thinking={busy} />
          <div>
            <p>
              {busy
                ? "Reading this page…"
                : answer || "I can read this page with you."}
            </p>
            {"speechSynthesis" in window && (
              <button
                onClick={() =>
                  voice.speaking ? voice.stop() : voice.read(current.text)
                }
              >
                {voice.speaking ? "Stop reading" : "Read aloud"}
              </button>
            )}
            {ai && (
              <button disabled={busy} onClick={explain}>
                Explain page
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
