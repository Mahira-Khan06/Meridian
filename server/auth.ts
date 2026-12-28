import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import type { Express, Response, Request } from "express";
import { rateLimit } from "express-rate-limit";
import type { storage } from "./db.ts";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = (p: string, s: string) =>
  new Promise<Buffer>((ok, fail) =>
    scrypt(
      p,
      s,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 200 * 1024 * 1024 },
      (e, b) => (e ? fail(e) : ok(b)),
    ),
  );
function token(req: Request) {
  return hash(
    req.headers.cookie?.match(/(?:^|;\s*)atlas=([a-f0-9]{64})(?:;|$)/)?.[1] ||
      "",
  );
}
export function auth(
  app: Express,
  { query, randomUUID }: Awaited<ReturnType<typeof storage>>,
) {
  const web = process.env.FIREBASE_WEB_CONFIG
    ? JSON.parse(process.env.FIREBASE_WEB_CONFIG)
    : null;
  const cookie = {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
  };
  app.get("/api/config", (_, res) =>
    res.json({
      web: web
        ? {
            apiKey: web.apiKey,
            authDomain: web.authDomain,
            projectId: web.projectId,
            appId: web.appId,
          }
        : null,
      ai: !!process.env.OPENAI_API_KEY,
      media: process.env.MEDIA_BASE || "/art",
    }),
  );
  async function start(res: Response, user: any) {
    const key = randomBytes(32).toString("hex");
    await query("INSERT INTO sessions VALUES($1,$2,now()+interval '30 days')", [
      hash(key),
      user.id,
    ]);
    res
      .cookie("atlas", key, { ...cookie, maxAge: 30 * 86400000 })
      .json({ id: user.id, email: user.email });
  }
  app.post(
    "/api/auth",
    rateLimit({ windowMs: 600000, limit: 25 }),
    async (req, res) => {
      const { action, password, idToken } = req.body;
      const invalid = () =>
        res.status(401).json({
          error: "Sign-in failed. Check your account and sign-in method.",
        });
      if (web) {
        if (typeof idToken !== "string") return void invalid();
        const { getApps, initializeApp } = await import("firebase-admin/app");
        const { getAuth } = await import("firebase-admin/auth");
        const user = await getAuth(
          getApps()[0] || initializeApp({ projectId: web.projectId }),
        )
          .verifyIdToken(idToken, true)
          .catch(() => null);
        if (!user?.email || !user.email_verified) return void invalid();
        const [member] = await query(
          "INSERT INTO members(id,email,provider) VALUES($1,$2,$3) ON CONFLICT(provider) DO UPDATE SET email=excluded.email RETURNING id,email",
          [randomUUID(), user.email.toLowerCase(), user.uid],
        );
        return start(res, member);
      }
      const email = String(req.body.email || "")
        .trim()
        .toLowerCase();
      if (
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
        email.length > 254 ||
        typeof password !== "string" ||
        password.length < 10 ||
        password.length > 256
      )
        return void res.status(400).json({
          error: "Use a valid email and a password of 10–256 characters.",
        });
      if (action === "signup") {
        const salt = randomBytes(16).toString("hex"),
          secret = salt + ":" + (await derive(password, salt)).toString("hex");
        const [member] = await query(
          "INSERT INTO members(id,email,secret) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id,email",
          [randomUUID(), email, secret],
        );
        if (!member)
          return void res
            .status(409)
            .json({ error: "Account unavailable. Try signing in." });
        return start(res, member);
      }
      const [member] = await query("SELECT * FROM members WHERE email=$1", [
        email,
      ]);
      const [salt, digest] = member?.secret?.split(":") || [
        "none",
        "00".repeat(64),
      ];
      if (
        !timingSafeEqual(
          await derive(password, salt),
          Buffer.from(digest, "hex"),
        ) ||
        !member?.secret
      )
        return void invalid();
      return start(res, member);
    },
  );
  app.post("/api/logout", async (req, res) => {
    await query("DELETE FROM sessions WHERE token=$1", [token(req)]);
    res.clearCookie("atlas", cookie).json({});
  });
  app.use("/api", async (req, res, next) => {
    const [user] = await query(
      "SELECT id,email FROM members JOIN sessions ON owner=id WHERE token=$1 AND expires>now()",
      [token(req)],
    );
    if (!user)
      return void res
        .status(401)
        .json({ error: "Session expired. Sign in again." });
    res.locals.user = user;
    next();
  });
}
