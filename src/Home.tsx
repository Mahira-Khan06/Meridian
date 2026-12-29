import { Research } from "./Research";
import { Species } from "./Species";
import { Catalogue3D, OnlineSearch, picture } from "./Online";
import { useState } from "react";
import { Logo } from "./Login";
import { subjects } from "./subjects";
import {
  Search,
  BookOpen,
  Box,
  UserRound,
  Bookmark,
  NotebookPen,
  GraduationCap,
} from "lucide-react";
import type { Store } from "./sync";
export const models = [0, 1, 5, 7];
const groups = [
  "Marine life",
  "Ocean depths",
  "Ecosystems",
  "Oceanography",
  "Prehistoric life",
  "Conservation",
];
const sets = [
  subjects.filter((s) => s.depth >= 0).map((s) => s.id),
  [1, 2, 20, 21, 22, 23],
  [12, 10, 26, 8],
  [24],
  [25],
  [26, 0, 11],
];
export function Home({
  store,
  go,
  open,
  initial = -1,
  ai = false,
}: {
  store?: Store;
  go: (n: number, model?: boolean) => void;
  open: (p: string) => void;
  initial?: number;
  ai?: boolean;
}) {
  const [page, P] = useState(initial === 1 ? "Field guides" : ""),
    [q, Q] = useState(""),
    [mode, M] = useState("All");
  const last = subjects.find((s) => String(s.id) === store?.read("last"));
  const dive = () => (store ? open("dive") : go(99));
  function change(title: string, filter = "All") {
    P(title);
    Q("");
    M(filter);
    window.scrollTo(0, 0);
  }
  function search() {
    document.getElementById("query")?.focus();
    document.getElementById("query")?.scrollIntoView({ block: "center" });
  }
  const list = subjects.filter(
    (s) =>
      (sets[groups.indexOf(page)] || subjects.map((t) => t.id)).includes(
        s.id,
      ) &&
      [s.name, s.latin, s.zone, s.hook]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()) &&
      (mode === "All" ||
        (mode === "3D"
          ? models.includes(s.id)
          : mode === "Notes"
            ? store?.read("note:" + s.id)
            : store?.read("star:" + s.id) === "1")),
  );
  const cards = (ids: number[]) => (
    <div className="shelf">
      {ids.map((id) => {
        const s = subjects.find((a) => a.id === id)!;
        return (
          <button key={id} onClick={() => go(id, mode === "3D")}>
            <img src={picture(s)} alt="" />
            <strong>{s.name}</strong>
            <i>{s.latin}</i>
            <span>
              {models.includes(id) ? (
                <>
                  <Box /> 3D model
                </>
              ) : (
                <>
                  <BookOpen /> Field guide
                </>
              )}
            </span>
            {store?.read("progress:" + id) && (
              <progress
                value={+store.read("progress:" + id)}
                max={s.chapters.length || 100}
              />
            )}
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="home">
      <div className="topbar">
        <button onClick={() => change("")}>
          <Logo />
        </button>
        <div className="worldtabs">
          <button
            onClick={() => {
              change("");
              requestAnimationFrame(() =>
                document.getElementById("explore")?.scrollIntoView(),
              );
            }}
          >
            Explore
          </button>
          <button onClick={() => change("3D Models", "3D")}>3D Models</button>
          <button onClick={() => change("Endangered Species")}>
            Endangered Species
          </button>
          <button onClick={() => change("Research")}>Research</button>
        </div>
        <div className="row">
          <button className="link" title="Search" onClick={search}>
            <Search />
          </button>
          <button onClick={() => open("account")}>
            {store ? (
              <>
                <UserRound />
                Account
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </div>
      </div>
      {!page && (
        <div className="hero">
          <h1>
            Discover what
            <br /> lies beneath.
          </h1>
          <p>
            Explore marine life, ocean ecosystems and the science of our blue
            planet.
          </p>
          <div className="row">
            <button className="primary" onClick={() => change(groups[0])}>
              Explore marine life
            </button>
            <button onClick={() => change("3D Models", "3D")}>
              Browse 3D models
            </button>
          </div>
        </div>
      )}
      <div className="content">
        {page && (
          <button className="link" onClick={() => change("")}>
            Home
          </button>
        )}
        <input
          id="query"
          type="search"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            if (mode !== "3D") M("All");
          }}
          placeholder={
            page === "Research"
              ? "Search marine studies by topic or species"
              : "Search species, habitats and ocean science"
          }
        />
        {page === "Research" ? (
          <Research q={q} search={Q} store={store} ai={ai} />
        ) : page || q ? (
          <>
            {(page !== "Endangered Species" || q) && (
              <h2>{q ? "Search results" : page}</h2>
            )}
            {page === "Endangered Species" && !q ? (
              <Species store={store} />
            ) : (
              <>
                <div className="row">
                  {["All", "3D", ...(store ? ["Saved", "Notes"] : [])].map(
                    (n) => (
                      <button
                        key={n}
                        className={mode === n ? "active" : ""}
                        onClick={() => M(n)}
                      >
                        {n}
                      </button>
                    ),
                  )}
                </div>
                {mode === "3D" && (
                  <p>
                    Four animated anatomy lessons · Search a marine animal above
                    to discover Sketchfab models. Availability varies.
                  </p>
                )}
                {cards(list.map((s) => s.id))}
                {mode === "3D" && !q && <Catalogue3D />}
              </>
            )}
            {!list.length && !q && page !== "Endangered Species" && (
              <p>No matching entries.</p>
            )}
            {(mode === "All" || mode === "3D") && (
              <OnlineSearch q={q} go={(n) => go(n, mode === "3D")} />
            )}
          </>
        ) : (
          <>
            <h2 id="explore">Explore the ocean</h2>
            <div className="tiles">
              {groups.map((n, i) => (
                <button
                  key={n}
                  onClick={() => (i === 1 ? dive() : change(n))}
                  style={{
                    backgroundImage:
                      "linear-gradient(transparent 28%,#01111ed9),url(/art/" +
                      [0, 2, 12, 24, 25, 26][i] +
                      ".webp)",
                  }}
                >
                  <strong>{n}</strong>
                </button>
              ))}
            </div>
            <div className="row between">
              <h2>Species to discover</h2>
              <button className="link" onClick={() => change(groups[0])}>
                View all species
              </button>
            </div>
            {cards([7, 5, 6, 11])}
            <div className="twins">
              <div className="deep">
                <h2>Explore the deep</h2>
                {[
                  "Sunlight · 0–200 m",
                  "Twilight · 200–1,000 m",
                  "Midnight · 1,000–4,000 m",
                  "Abyssal · 4,000–6,000 m",
                  "Hadal · 6,000 m and deeper",
                ].map((t) => (
                  <div key={t}>{t}</div>
                ))}
                <button className="primary" onClick={dive}>
                  {store?.read("progress:97")
                    ? "Resume descent"
                    : "Begin descent"}
                </button>
              </div>
              <div>
                <h2>Your field library</h2>
                <button
                  onClick={() =>
                    store ? change("Field guides", "Saved") : open("account")
                  }
                >
                  <Bookmark />
                  Saved discoveries
                </button>
                <button
                  onClick={() =>
                    store ? change("Field guides", "Notes") : open("account")
                  }
                >
                  <NotebookPen />
                  Research notes
                </button>
                <button
                  onClick={() => (last ? go(last.id) : change("Field guides"))}
                >
                  <GraduationCap />
                  {last ? "Resume · " + last.name : "Continue learning"}
                </button>
                {!store && (
                  <button onClick={() => open("account")}>
                    Sign in to your library
                  </button>
                )}
              </div>
            </div>
          </>
        )}
        <div className="row between">
          <Logo />
          <button className="link" onClick={() => change("Research")}>
            Research & sources
          </button>
        </div>
      </div>
    </div>
  );
}
