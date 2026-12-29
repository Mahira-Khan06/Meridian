import { MoreLife } from "./Explore";
import { Robot, useVoice } from "./Robot";
import { OnlineSearch, picture, Further } from "./Online";
import { FieldMedia } from "./FieldMedia";
import { Reading } from "./Reading";
import { Life } from "./Life";
import { useEffect, useRef, useState } from "react";
import {
  Volume2,
  Highlighter,
  BookOpen,
  NotebookPen,
  History,
  Mic,
  Square,
} from "lucide-react";
import type { Subject } from "./subjects";
import { subjects } from "./subjects";
import { api, type Store } from "./sync";
export type Props = {
  s: Subject;
  store: Store;
  open: (id: string) => void;
  config: any;
};
export function Sources({ s }: { s: Subject }) {
  return (
    <>
      <h3>Read the sources</h3>
      {[
        ...s.sources,
        ...(s.depth >= 0
          ? [
              [
                "Smithsonian · Ocean layers",
                "https://ocean.si.edu/ecosystems/deep-sea/ocean-layers",
              ],
            ]
          : []),
      ].map(([name, url]) => (
        <a
          className="source"
          key={name}
          target="_blank"
          rel="noreferrer"
          href={url}
        >
          {name}
        </a>
      ))}
      {s.id < 1001 && (
        <p className="sub">
          Original educational summaries. Animal and habitat scenes are AI
          illustrations with approximate markers. Depths are example encounters.
          Follow the references for observations and photographs.
        </p>
      )}
    </>
  );
}
function speak(t: string) {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    for (const sentence of t.match(/[^.!?]+[.!?]?/g) || []) {
      const u = new SpeechSynthesisUtterance(sentence);
      u.lang = "en-US";
      u.rate = 0.95;
      speechSynthesis.speak(u);
    }
  }
}
export function Guide({ s, store, open }: Props) {
  const pk = "progress:" + s.id,
    hk = "highlight:" + s.id,
    n = Number(store.read(pk)) || 0;
  const i = Math.min(n, s.chapters.length - 1),
    [title, ...paras] = s.chapters[i];
  const quote = store.read(hk);
  const [font, F] = useState(19),
    [message, M] = useState(""),
    ref = useRef<HTMLElement>(null);
  function turn(j: number) {
    store.write(pk, String(j));
    M("");
    window.speechSynthesis?.cancel();
    ref.current?.scrollIntoView();
  }
  function highlight() {
    const a = getSelection();
    if (
      a &&
      ref.current?.contains(a.anchorNode) &&
      ref.current.contains(a.focusNode) &&
      a.toString().trim()
    ) {
      store.write(
        hk,
        (quote + "\n" + a.toString().trim()).trim().slice(0, 38000),
      );
      M("Saved to your notebook");
      a.removeAllRanges();
    } else M("Select some chapter text to highlight.");
  }
  return (
    <>
      <small>
        {s.id === 0 ? "Field guide" : "Field notes"} · {s.name}
      </small>
      <div className="row topicNav">
        {[
          ["model", "3D viewer"],
          ["film", "Footage"],
          ["papers", "Research"],
          ["records", "Observations"],
          ["tutor", "Teacher"],
          ["dive", "Expedition"],
        ].map(([a, b]) => (
          <button key={a} onClick={() => open(a)}>
            {b}
          </button>
        ))}
      </div>
      <div className="bookbar">
        <select
          aria-label="Chapter"
          value={i}
          onChange={(e) => turn(+e.target.value)}
        >
          {s.chapters.map(([t], j) => (
            <option value={j} key={t}>
              {j + 1}. {t}
            </option>
          ))}
        </select>
        <button onClick={() => F(font >= 25 ? 17 : font + 2)}>Aa</button>
        <button
          title="Highlight selected text"
          onMouseDown={(e) => e.preventDefault()}
          onClick={highlight}
        >
          <Highlighter />
        </button>
        <button title="Notes" onClick={() => open("notes")}>
          <NotebookPen />
        </button>
      </div>
      <progress max={s.chapters.length} value={n} />
      <article ref={ref} style={{ fontSize: font }}>
        <MoreLife s={s} key={s.id} />
        <h2>{title}</h2>
        <FieldMedia key={s.id + "-" + i} s={s} chapter={i} title={title} />
        {s.id === 0 && [0, 4, 5].includes(i) && <Life />}
        {paras.map((p, j) => (
          <p key={j}>
            {p
              .split(
                quote
                  ? new RegExp(
                      "(" +
                        quote
                          .split("\n")
                          .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
                          .join("|") +
                        ")",
                      "g",
                    )
                  : /($^)/,
              )
              .map((x, m) => (m % 2 ? <mark key={m}>{x}</mark> : x))}
          </p>
        ))}
        {s.id < 1001 ? (
          <Reading s={s} key={s.id} />
        ) : (
          <p className="sub">
            <a href={s.sources[0][1]} target="_blank" rel="noreferrer">
              Wikipedia contributors · {s.name}
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>{" "}
            · Sections reformatted
          </p>
        )}
      </article>
      <div className="row">
        <button disabled={!i} onClick={() => turn(i - 1)}>
          Previous
        </button>
        <button
          className="primary"
          disabled={n === s.chapters.length}
          onClick={() => turn(i + 1)}
        >
          {n === s.chapters.length
            ? "Completed"
            : i === s.chapters.length - 1
              ? "Mark complete"
              : "Next chapter"}
        </button>
      </div>
      <p role="status">{message}</p>
      <div className="row">
        {"speechSynthesis" in window && (
          <>
            <button onClick={() => speak(paras.join(" "))}>
              <Volume2 />
              Listen
            </button>
            <button title="Stop" onClick={() => speechSynthesis.cancel()}>
              <Square />
            </button>
          </>
        )}
        <button onClick={() => open("tutor")}>Ask the guide</button>
      </div>
      <Further s={s} key={s.id} />
      <Sources s={s} />
    </>
  );
}
export function Notes({ s, store, open }: Props) {
  const k = "note:" + s.id,
    h = "highlight:" + s.id;
  const [past, P] = useState<any[]>([]),
    [message, M] = useState("");
  async function history() {
    try {
      const a = await api("history/" + k);
      P(a);
      M(
        a.length
          ? "Select a saved version to review"
          : "No synced versions yet.",
      );
    } catch {
      M("History unavailable. Try again when connected.");
    }
  }
  return (
    <>
      <small>{s.name}</small>
      <h2>Field notebook</h2>
      <div className="row">
        <button onClick={() => open("guide")}>
          <BookOpen />
          Read
        </button>
        <button onClick={history}>
          <History />
          History
        </button>
        <button className="link" onClick={() => open("account")}>
          {store.status}
        </button>
      </div>
      <textarea
        aria-label="Study notes"
        maxLength={38000}
        placeholder="What did you notice?"
        value={store.read(k)}
        onChange={(e) => store.write(k, e.target.value)}
      />
      {store.read(h) && (
        <>
          <h3>Highlights</h3>
          <blockquote>{store.read(h)}</blockquote>
        </>
      )}
      <p>{message}</p>
      {past.map((item) => (
        <details key={item.revision}>
          <summary>
            Version {item.revision} · {new Date(item.changed).toLocaleString()}
          </summary>
          <p>{item.v}</p>
          <button disabled={store.dirty} onClick={() => store.write(k, item.v)}>
            Restore as new draft
          </button>
        </details>
      ))}
    </>
  );
}
export function Tutor({ s, config, open }: Props) {
  const voiceState = useVoice();
  const [q, Q] = useState(""),
    [answer, A] = useState(""),
    [voice, V] = useState(true),
    [busy, B] = useState(false);
  const rec = useRef<any>(null);
  useEffect(
    () => () => {
      rec.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  const Speech =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;
  function listen() {
    const r = (rec.current = new Speech());
    r.lang = "en-US";
    r.onresult = (e: any) => Q(e.results[0][0].transcript.slice(0, 600));
    r.onerror = () => A("Microphone unavailable. Type a question below.");
    r.start();
  }
  async function ask(t: string) {
    if (!t.trim() || busy) return;
    B(true);
    Q(t);
    let result = "";
    if (config.ai)
      try {
        result = (await api("ask", { id: s.id, question: t })).answer;
      } catch {}
    if (!result) {
      const words =
        t
          .toLowerCase()
          .replace(/breath\w*/g, "lungs")
          .replace(/migrat\w*/g, "migration")
          .replace(/eat\w*/g, "food")
          .match(/[a-z]{4,}/g)
          ?.filter(
            (x) =>
              ![
                "what",
                "that",
                "does",
                "where",
                "when",
                "tell",
                "this",
                "about",
                "with",
                "they",
                "have",
                "their",
                "turtle",
                "explain",
              ].includes(x),
          ) || [];
      const ranked = s.chapters
        .flatMap(([name, ...body]) =>
          body.map((p) => ({
            p,
            name,
            score: words.reduce(
              (a, w) =>
                a +
                Number((name + " " + p).toLowerCase().includes(w.slice(0, 6))),
              0,
            ),
          })),
        )
        .sort((a, b) => b.score - a.score);
      const best = ranked[0];
      result =
        (config.ai ? "Local guide · " : "") +
        (best?.score
          ? best.name + ". " + best.p
          : "I could not match that to this guide. Try a chapter title or open the research sources.");
    }
    A(result);
    B(false);
    if (voice && document.querySelector(".tutor")) voiceState.read(result);
  }
  return (
    <div className="tutor">
      <Robot thinking={busy} talk={voiceState.speaking} />
      <small>{config.ai ? "AI companion" : "Local chapter finder"}</small>
      <h2>Ask the guide</h2>
      <p>
        {config.ai
          ? "Your question and the public guide go to OpenAI. Check the sources below."
          : "I can find and read passages from this guide. Free-form AI requires a server key."}
      </p>
      <div className="row">
        {s.chapters.slice(0, 3).map(([name]) => (
          <button key={name} onClick={() => ask(name)}>
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{busy ? "Reading…" : answer}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          aria-label="Question"
          maxLength={600}
          value={q}
          onChange={(e) => Q(e.target.value)}
          placeholder={"Ask about " + s.name}
        />
        <div className="row">
          <button disabled={busy} className="primary">
            Ask
          </button>
          {Speech && (
            <button
              type="button"
              onClick={listen}
              title="Dictate using browser speech recognition"
            >
              <Mic />
            </button>
          )}
          {"speechSynthesis" in window && (
            <button
              type="button"
              onClick={() => {
                if (voice) voiceState.stop();
                else if (answer) voiceState.read(answer);
                V(!voice);
              }}
            >
              <Volume2 />
              {voice ? "Mute" : "Read aloud"}
            </button>
          )}
        </div>
      </form>
      <button className="link" onClick={() => open("guide")}>
        Open field guide
      </button>
      <Sources s={s} />
    </div>
  );
}
export function Library({
  store,
  config,
  select,
}: {
  store: Store;
  config: any;
  select: (n: number) => void;
}) {
  const [q, Q] = useState(""),
    [saved, S] = useState(false);
  const list = subjects.filter(
    (s) =>
      (!saved || store.read("star:" + s.id) === "1") &&
      [s.name, s.latin, s.zone, s.hook]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <small>Expedition library</small>
      <h2>Explore subjects</h2>
      <input
        placeholder="Search names and habitats"
        value={q}
        onChange={(e) => {
          Q(e.target.value);
        }}
      />
      <div className="row">
        <button className={saved ? "" : "active"} onClick={() => S(false)}>
          All subjects
        </button>
        <button className={saved ? "active" : ""} onClick={() => S(true)}>
          Bookmarked
        </button>
      </div>
      {!list.length && <p>No matching subjects here.</p>}
      <div className="grid">
        {list.map((s) => (
          <button key={s.id} onClick={() => select(s.id)}>
            <img alt="" src={picture(s, config.media)} />
            {s.name}
            <span>
              {s.chapters.length ? (
                <>
                  {s.chapters.length} {s.id === 0 ? "chapters" : "topics"} ·{" "}
                  {Math.round(
                    ((+store.read("progress:" + s.id) || 0) * 100) /
                      s.chapters.length,
                  )}
                  % read
                </>
              ) : (
                "Online guide"
              )}{" "}
              {store.read("note:" + s.id) ? " · Notes" : ""}
            </span>
          </button>
        ))}
      </div>
      {!saved && <OnlineSearch q={q} go={select} />}
    </>
  );
}
