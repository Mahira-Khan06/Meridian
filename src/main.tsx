import { Viewer, Evidence, Film, Observations } from "./Explore";
import { Robot } from "./Robot";
import { Lab } from "./Lab";
import { restore, remember, useArticle, picture } from "./Online";
import { Dive } from "./Dive";
import { Home, models } from "./Home";

import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  NotebookPen,
  BookOpen,
  Bookmark,
  Plus,
  X,
  Globe2,
  Orbit,
  Waves,
  CircleUser,
  Box,
  Check,
  Mouse,
  Pause,
  Play,
} from "lucide-react";
import { subjects } from "./subjects";
import { api, createStore, useSync, type Store } from "./sync";
import Login, { Logo } from "./Login";
import { Library, Guide, Notes, Tutor, Sources } from "./Study";
import "./style.css";
import "./home.css";

const find = (n: number) => subjects.find((s) => s.id === n) || subjects[0];
function Account({ store }: { store: Store }) {
  const [msg, M] = useState("");
  async function exit() {
    try {
      await api("logout", {});
      location.reload();
    } catch {
      M("Reconnect to sign out.");
    }
  }
  return (
    <>
      <small>Personal library</small>
      <h2>Your account</h2>
      <p>{store.user.email}</p>
      <p>{store.status}</p>
      {store.conflicts.map((e) => (
        <section key={e.k}>
          <h3>{find(+e.k.split(":")[1]).name} · changed elsewhere</h3>
          <p>Local draft</p>
          <blockquote>{e.v}</blockquote>
          <p>Server version</p>
          <blockquote>{e.remote!.v}</blockquote>
          <div className="row">
            <button onClick={() => store.resolve(e, true)}>Keep local</button>
            <button onClick={() => store.resolve(e, false)}>Use server</button>
          </div>
        </section>
      ))}
      <button
        onClick={() => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([JSON.stringify(store.values, null, 2)], {
              type: "application/json",
            }),
          );
          a.download = "meridian-study.json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 3000);
        }}
      >
        Export study data
      </button>{" "}
      <button disabled={store.dirty} onClick={exit}>
        Sign out
      </button>
      <p>{msg}</p>
      <p className="sub">
        Finish syncing before signing out. A draft marked offline is only on
        this device. Reconnect and reopen this account to retry.
      </p>
    </>
  );
}
function Atlas({
  store,
  config,
  target,
  start3d,
}: {
  store: Store;
  config: any;
  target?: number;
  start3d?: boolean;
}) {
  useSync(store);
  const [home, setHome] = useState(target === undefined || target === 99),
    [world, setWorld] = useState(-1);
  function back(w = -1) {
    setWorld(w);
    setHome(true);
    open("");
    window.scrollTo(0, 0);
  }

  const [id, ID] = useState(find(target ?? +store.read("last")).id),
    [panel, P] = useState(
      target === 99
        ? "dive"
        : start3d
          ? "model"
          : target && target >= 1001
            ? "guide"
            : "",
    ),
    [pin, H] = useState(-1),
    [level, L] = useState(40),
    [paused, B] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const modal = useRef<HTMLDialogElement>(null),
    lock = useRef(0),
    touch = useRef(0);
  const s = find(id),
    ocean = s.depth >= 0,
    star = "star:" + id,
    saved = store.read(star) === "1",
    stops = subjects
      .filter((a) => a.depth >= 0)
      .sort((a, b) => a.depth - b.depth)
      .map((a) => a.id);
  const open = (p: string) => {
    window.speechSynthesis?.cancel();
    P(p);
    H(-1);
  };
  const select = (n: number, asModel = false) => {
    setHome(false);
    window.scrollTo(0, 0);
    ID(n);
    L(40);
    open(asModel ? "model" : n >= 1001 ? "guide" : "");
    remember(store, n);
    store.write("last", String(n));
  };
  useEffect(() => {
    if (panel) {
      modal.current?.showModal();
      modal.current?.scrollTo(0, 0);
    } else modal.current?.close();
  }, [panel, id]);
  function dive(delta: number) {
    if (home || panel || !ocean || Date.now() < lock.current) return;
    lock.current = Date.now() + 650;
    const next = stops[stops.indexOf(id) + delta];
    if (next != null) select(next);
  }
  const loading = useArticle(s, store, !home);
  const props = { store, config, s, open };
  const name = s.name.split(" "),
    art = config.media + "/";
  return (
    <div
      className={home ? "portal" : "atlas " + (paused ? "paused" : "")}
      onWheel={(e) => {
        if (!e.ctrlKey && Math.abs(e.deltaY) > 12) dive(Math.sign(e.deltaY));
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        const d = touch.current - e.changedTouches[0].clientY;
        if (Math.abs(d) > 60) dive(Math.sign(d));
      }}
    >
      {home ? (
        <Home
          ai={config.ai}
          store={store}
          go={select}
          open={open}
          initial={world}
          key={world}
        />
      ) : (
        <>
          {" "}
          <div
            className="ocean"
            key={id}
            style={{
              backgroundImage:
                "url(" + JSON.stringify(picture(s, config.media)) + ")",
            }}
          >
            {s.pins.map(([x, y, t], i) => (
              <button
                key={t}
                aria-label={t}
                className={"pin " + (pin === i ? "active" : "")}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => H(pin === i ? -1 : i)}
              >
                <Plus />
              </button>
            ))}
          </div>
          <div className="shade" />
          <div className="snow" />
          <header>
            <button className="link" aria-label="Home" onClick={() => back()}>
              <Logo />
            </button>
            <nav>
              <button onClick={() => back(1)}>Explore</button>
              <button onClick={() => open("lab")}>Ocean Lab</button>
              <button onClick={() => open("dive")}>Expedition</button>
            </nav>
            <div className="row tools">
              <button title="Explore library" onClick={() => open("library")}>
                <Search />
              </button>
              <button title="Notebook" onClick={() => open("notes")}>
                <NotebookPen />
              </button>
              <button
                title="Account and saved data"
                onClick={() => open("account")}
              >
                <CircleUser />
              </button>
            </div>
          </header>
          <main>
            {pin < 0 ? (
              <>
                <small>
                  {s.zone}
                  {ocean ? "   /   " + s.depth + " m" : ""}
                </small>
                <h1>
                  {name.length > 1 ? (
                    <>
                      {name.slice(0, -1).join(" ")} <br />
                      {name.at(-1)}
                    </>
                  ) : (
                    s.name
                  )}
                </h1>
                <i>{s.latin}</i>
                <p>{s.hook}</p>
                <div className="row">
                  <button className="primary" onClick={() => open("guide")}>
                    <BookOpen />
                    {store.read("progress:" + id)
                      ? "Resume guide"
                      : "Field guide"}
                  </button>
                  <button onClick={() => open("lab")}>Lab</button>
                  {
                    <button
                      title="3D anatomy and community models"
                      onClick={() => open("model")}
                    >
                      <Box />
                      3D
                    </button>
                  }
                  <button
                    title={saved ? "Remove bookmark" : "Bookmark"}
                    onClick={() => store.write(star, saved ? "0" : "1")}
                  >
                    <Bookmark fill={saved ? "currentColor" : "none"} />
                  </button>
                </div>
              </>
            ) : (
              <section>
                <small>
                  {s.name} · {pin + 1}/{s.pins.length}
                </small>
                <h2>{s.pins[pin][2]}</h2>
                <p>{s.pins[pin][3]}</p>
                <div className="row">
                  <button onClick={() => H(-1)}>Overview</button>
                  <button onClick={() => H((pin + 1) % s.pins.length)}>
                    Next feature
                  </button>
                </div>
              </section>
            )}
          </main>
          <aside>
            <button
              className="bot"
              title="Talk to the guide"
              onClick={() => open("tutor")}
            >
              <Robot />
            </button>
            <span>Ask guide</span>
          </aside>
          <footer>
            <div className="row stops">
              <button onClick={() => open("library")}>Library</button>
              <button onClick={() => open("dive")}>Resume dive</button>
            </div>{" "}
            <div className="footmenu">
              <button className="link" onClick={() => open("account")}>
                <Check />
                {store.status}
              </button>
              <button className="link" onClick={() => open("papers")}>
                Research
              </button>
              <button
                title="Toggle motion"
                className="link"
                onClick={() => B(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            </div>
          </footer>
        </>
      )}
      <dialog
        ref={modal}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === modal.current) open("");
        }}
      >
        <div className="pane">
          <button className="close" title="Close" onClick={() => open("")}>
            <X />
          </button>
          {panel === "lab" ? (
            <Lab store={store} ai={config.ai} />
          ) : loading && (panel === "guide" || panel === "tutor") ? (
            loading
          ) : panel === "dive" ? (
            <Dive
              store={store}
              select={(n, view) => {
                select(n);
                P(view || "guide");
              }}
            />
          ) : panel === "guide" ? (
            <Guide {...props} />
          ) : panel === "library" ? (
            <Library store={store} config={config} select={select} />
          ) : panel === "notes" ? (
            <Notes {...props} />
          ) : panel === "account" ? (
            <Account store={store} />
          ) : panel === "tutor" ? (
            <Tutor {...props} />
          ) : panel === "model" ? (
            <Viewer key={id} s={s} />
          ) : panel === "papers" ? (
            <Evidence key={id} s={s} store={store} ai={config.ai} />
          ) : panel === "film" ? (
            <Film key={id} s={s} />
          ) : panel === "records" ? (
            <Observations key={id} s={s} />
          ) : panel === "sources" ? (
            <Evidence key={id} s={s} store={store} ai={config.ai} />
          ) : null}
          {[
            "model",
            "papers",
            "records",
            "film",
            "sources",
            "tutor",
            "notes",
          ].includes(panel) && (
            <div className="row related">
              <button onClick={() => open("guide")}>Back to guide</button>
              <button onClick={() => open("dive")}>Resume expedition</button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
function App() {
  const [target, choose] = useState<number>();
  const [start3d, view] = useState(false);
  const [login, setLogin] = useState(false);
  const [cfg, C] = useState<any>(),
    [store, S] = useState<Store>(),
    [error, E] = useState(false);
  async function enter() {
    const state = await createStore(await api("me"));
    restore(state);
    if (target) remember(state, target);
    if (target !== undefined && target !== 99)
      state.write("last", String(target));
    S(state);
  }
  useEffect(() => {
    (async () => {
      const config = await api("config");
      try {
        await enter();
      } catch (e: any) {
        if (e.status !== 401) throw e;
      }
      C(config);
    })().catch(() => E(true));
  }, []);
  return store && cfg ? (
    <Atlas config={cfg} store={store} target={target} start3d={start3d} />
  ) : cfg ? (
    login ? (
      <>
        <button
          style={{ position: "fixed", left: 20, bottom: 16, zIndex: 5 }}
          onClick={() => setLogin(false)}
        >
          Home
        </button>
        <Login config={cfg} enter={enter} />
      </>
    ) : (
      <Home
        go={(n, m) => {
          view(!!m);
          choose(n);
          setLogin(true);
          window.scrollTo(0, 0);
        }}
        open={() => {
          view(false);
          choose(undefined);
          setLogin(true);
          window.scrollTo(0, 0);
        }}
      />
    )
  ) : (
    <div className="pane">
      {error
        ? "Server unavailable. Reconnect and refresh."
        : "Opening your atlas…"}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
