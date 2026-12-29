import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
test("Local accounts, isolation, revision checks, history and session invalidation", async (t) => {
  const app = spawn(process.execPath, ["server/index.ts"], {
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      PORT: "0",
      TEST_MEMORY: "yes",
      DATABASE_URL: "",
      FIREBASE_WEB_CONFIG: "",
      PUBLIC_ORIGIN: "",
      NODE_ENV: "test",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => app.kill());
  let buffer = "";
  const port = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error("startup timed out")), 25000);
    app.stdout.on("data", (chunk) => {
      buffer += chunk;
      const m = buffer.match(/listening on (\d+)/);
      if (m) {
        clearTimeout(timeout);
        resolve(m[1]);
      }
    });
  });
  let cookie = "";
  async function req(path, body, expected = 200) {
    const r = await fetch("http://127.0.0.1:" + port + "/api/" + path, {
      method: body ? (path === "item" ? "PUT" : "POST") : "GET",
      headers: { "Content-Type": "application/json", "x-atlas": "1", cookie },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, expected, path + " " + r.status);
    if (path === "auth" && r.ok)
      cookie = r.headers.get("set-cookie").split(";")[0];
    return r.json();
  }
  await req("me", undefined, 401);
  const person = {
    action: "signup",
    email: "one@atlas.example",
    password: "not-a-real-passphrase",
  };
  const me = await req("auth", person),
    item = { account: me.id, k: "note:0", v: "green", revision: 0 };
  await req("item", item);
  await req("item", { ...item, v: "duplicate" }, 409);
  await req("item", { ...item, v: "turtle", revision: 1 });
  const stale = await req(
    "item",
    { ...item, v: "revision conflict", revision: 1 },
    409,
  );
  assert.equal(stale.v, "turtle");
  assert.equal((await req("history/note:0")).length, 2);
  await req("logout", {});
  await req("me", undefined, 401);
  await req("auth", { ...person, email: "two@atlas.example" });
  assert.equal((await req("me")).items.length, 0);
  assert.deepEqual(await req("history/note:0"), []);
  await req("item", item, 403);
  await req("auth", { ...person, action: "login" });
  assert.equal((await req("me")).items[0].v, "turtle");
  for (const key of ["topic", "note", "progress", "star", "highlight"]) {
    await req("item", { ...item, k: key + ":4247681", v: "saved" });
  }
  assert.equal((await req("history/note:4247681"))[0].v, "saved");
  await req("item", { ...item, k: "note:invalid" }, 400);
});

test("Online articles separate headings and remove references", async () => {
  const { splitText } = await import("../server/ocean.ts");
  assert.deepEqual(
    splitText(
      "Lead\n== Habitat ==\nReef\n=== Food ===\nAlgae\n== References ==\nCitation",
    ),
    [
      ["Overview", "Lead"],
      ["Habitat", "Reef"],
      ["Food", "Algae"],
    ],
  );
});
test("Research keeps licensed paper paragraphs and drops figure captions", async () => {
  const { sections } = await import("../server/research.ts");
  const body =
    "<body><sec><title>Results</title><p>A <italic>finding</italic>.</p><fig><p>Omit</p></fig></sec></body>";
  assert.throws(() => sections(body));
  assert.deepEqual(
    sections(
      "<permissions>https://creativecommons.org/licenses/by/4.0/</permissions>" +
        body,
    ).parts,
    [["Results", "A finding."]],
  );
});
test("Marine catalogue excludes entertainment and unrelated entries", async () => {
  const { marinePage } = await import("../server/ocean.ts");
  assert.ok(marinePage({ title: "Dolphin", description: "Marine mammal" }));
  for (const title of [
    "Cartoon",
    "Football",
    "SpongeBob SquarePants (TV series)",
  ])
    assert.equal(marinePage({ title, description: "Entertainment" }), false);
  assert.equal(
    marinePage({
      title: "Cartoon",
      description: "animated cartoon about marine life",
    }),
    false,
  );
});
test("Guide answers questions beyond the current species and separates feeding from breathing", async () => {
  const { evidence } = await import("../server/teacher.ts");
  for (const [question, answer] of [
    ["How do whale sharks breathe?", /gills/i],
    ["What do whale sharks eat?", /plankton/i],
    ["Why are vaquitas endangered?", /gillnet/i],
    ["How do tripod fish move?", /pelvic/i],
  ]) {
    const result = await evidence(question, "Green sea turtle");
    assert.match(result[0].text, answer);
  }
});
test("In-app video choices require no credentials", async () => {
  const { videos } = await import("../server/ocean.ts");
  for (const topic of [
    "Common octopus",
    "Whale shark",
    "Unknown marine subject",
  ]) {
    const records = videos(topic);
    assert.ok(records.length);
    assert.ok(records.every((x) => /^[a-zA-Z0-9_-]{11}$/.test(x.id)));
  }
});
test("Depth and collection readers have linked media and all study fields", async () => {
  const { profiles, media, depths, categories } =
    await import("../src/profiles.ts");
  assert.equal(depths.length, 10);
  assert.deepEqual(
    depths,
    depths.slice().sort((a, b) => a - b),
  );
  assert.equal(profiles.length, depths.length + categories.length * 3);
  assert.equal(media.length, profiles.length);
  for (const [i, p] of profiles.entries()) {
    assert.ok(p.length >= (i < 10 ? 8 : 9));
    assert.match(media[i][1], /^https:\/\/(thumb|upload)\.wikimedia\.org\//);
  }
});
