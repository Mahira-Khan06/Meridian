import { get, set } from "idb-keyval";
import { useEffect, useReducer } from "react";
export async function api(
  path: string,
  body?: unknown,
  method = body ? "POST" : "GET",
) {
  const r = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Atlas": "1" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(
      path.startsWith("ocean/paper?") || path === "ask" ? 60000 : 30000,
    ),
  });
  const data = await r.json();
  if (!r.ok)
    throw Object.assign(new Error(data.error || "Could not save"), {
      status: r.status,
      data,
    });
  return data;
}
type Item = { v: string; revision: number; k: string };
type Entry = Item & { remote?: Item };
export async function createStore(user: {
  id: string;
  email: string;
  items: Item[];
}) {
  const key = "atlas:" + user.id;
  const values: Record<string, Entry> = Object.fromEntries(
    user.items.map((i) => [i.k, i]),
  );
  let pending: Record<string, Entry> = {},
    status = "",
    local = true,
    busy = false,
    timer = 0,
    active = true;
  try {
    pending = (await get(key)) || {};
  } catch {
    local = false;
  }
  for (const item of Object.values(pending)) {
    const server = values[item.k];
    if (server?.v === item.v) delete pending[item.k];
    else {
      if (server && server.revision !== item.revision) item.remote = server;
      values[item.k] = item;
    }
  }
  const notify = () => store.change();
  function persist() {
    if (local)
      set(key, pending).catch(() => {
        local = false;
        notify();
      });
  }
  async function flush() {
    if (busy || !active) return;
    busy = true;
    try {
      for (const k of Object.keys(pending)) {
        const entry = pending[k];
        if (!entry || entry.remote || !active) continue;
        try {
          const r = await api(
            "item",
            { k, v: entry.v, revision: entry.revision, account: user.id },
            "PUT",
          );
          values[k].revision = r.revision;
          if (pending[k].v === entry.v) delete pending[k];
          else pending[k].revision = r.revision;
          status = "";
          persist();
        } catch (e: any) {
          if (e.status === 409) {
            if (e.data.v === pending[k].v) {
              values[k].revision = e.data.revision;
              delete pending[k];
            } else if (
              k.startsWith("memo:") ||
              k.startsWith("note:") ||
              k.startsWith("highlight:")
            )
              pending[k].remote = e.data;
            else pending[k].revision = e.data.revision;
            persist();
          } else {
            status =
              e.status === 401
                ? "Session expired · reload to sign in"
                : e.status === 403
                  ? "Account changed · reload"
                  : "Offline · retrying";
            break;
          }
        }
      }
    } finally {
      busy = false;
      notify();
      if (active && Object.values(pending).some((x) => !x.remote))
        schedule(status ? 6000 : 900);
    }
  }
  function schedule(t: number) {
    clearTimeout(timer);
    timer = window.setTimeout(flush, t);
  }
  const store = {
    user,
    values,
    change: () => {},
    read: (k: string) => values[k]?.v || "",
    get conflicts() {
      return Object.values(pending).filter((x) => x.remote);
    },
    get status() {
      return this.conflicts.length
        ? "Compare drafts"
        : Object.keys(pending).length
          ? local
            ? status || "Saving…"
            : "Unsynced · keep open"
          : "Saved";
    },
    get dirty() {
      return !!Object.keys(pending).length;
    },
    write(k: string, v: string) {
      if (values[k]?.v === v) return;
      values[k] = pending[k] = {
        k,
        v,
        revision: values[k]?.revision || 0,
        remote: pending[k]?.remote,
      };
      persist();
      schedule(650);
      notify();
    },
    resolve(e: Entry, useMine: boolean) {
      const remote = e.remote!;
      delete pending[e.k];
      values[e.k] = { ...remote, k: e.k };
      if (useMine) this.write(e.k, e.v);
      persist();
      notify();
    },
    start() {
      active = true;
      schedule(1);
      window.addEventListener("online", flush);
      return () => {
        active = false;
        clearTimeout(timer);
        window.removeEventListener("online", flush);
      };
    },
    flush,
  };
  return store;
}
export type Store = Awaited<ReturnType<typeof createStore>>;
export function useSync(store: Store) {
  const [, redraw] = useReducer((n) => n + 1, 0);
  store.change = redraw;
  useEffect(() => store.start(), [store]);
}
