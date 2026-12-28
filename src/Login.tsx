import { useState } from "react";
import { Waves, Mail, LockKeyhole } from "lucide-react";
import { api } from "./sync";
export function Logo() {
  return (
    <strong className="brand">
      <img width="34" height="34" src="/art/compass.png" alt="" /> Meridian
    </strong>
  );
}
export default function Login({
  config,
  enter,
}: {
  config: any;
  enter: () => Promise<void>;
}) {
  const [join, J] = useState(false),
    [msg, M] = useState(""),
    [busy, B] = useState(false);
  async function run(method: string) {
    const { email, password } = Object.fromEntries(
      new FormData(document.querySelector("form")!),
    ) as Record<string, string>;
    B(true);
    M("");
    try {
      if (config.web) {
        const app = await import("firebase/app"),
          f = await import("firebase/auth");
        const a = f.getAuth(app.getApps()[0] || app.initializeApp(config.web));
        await f.setPersistence(a, f.inMemoryPersistence);
        if (method === "reset") {
          await f.sendPasswordResetEmail(a, email);
          return M("Check your inbox for a reset link.");
        }
        const { user } =
          method === "google"
            ? await f.signInWithPopup(a, new f.GoogleAuthProvider())
            : await (
                join
                  ? f.createUserWithEmailAndPassword
                  : f.signInWithEmailAndPassword
              )(a, email, password);
        if (!user.emailVerified) {
          await f.sendEmailVerification(user);
          J(false);
          return M("Verify your email and sign in again.");
        }
        await api("auth", { idToken: await user.getIdToken() });
      } else
        await api("auth", {
          email,
          password,
          action: join ? "signup" : "login",
        });
      await enter();
    } catch (e: any) {
      M(e.code || e.message);
    } finally {
      B(false);
    }
  }
  return (
    <div className="login">
      <div className="splash">
        <Logo />
        <div>
          <small>Marine atlas</small>
          <h1>
            Explore
            <br />
            <em>the ocean.</em>
          </h1>
        </div>
        <span>Marine science field library</span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run("email");
        }}
      >
        <small>Personal library</small>
        <h2>{join ? "Create account" : "Welcome back"}</h2>
        <p>
          {join
            ? "Keep your notes, bookmarks and reading progress together."
            : "Sign in to continue your dive."}
        </p>
        <label>
          <Mail /> Email
          <input
            autoComplete="email"
            type="email"
            name="email"
            required
            placeholder="you@example.com"
          />
        </label>
        <label>
          <LockKeyhole /> Password
          <input
            type="password"
            name="password"
            minLength={10}
            maxLength={256}
            required
            autoComplete={join ? "new-password" : "current-password"}
            placeholder="At least 10 characters"
          />
        </label>
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : join ? "Create account" : "Sign in"}
        </button>
        {config.web && (
          <>
            <button type="button" onClick={() => run("google")}>
              Continue with Google
            </button>
            <button type="button" onClick={() => run("reset")}>
              Forgot password?
            </button>
          </>
        )}
        <button
          className="link"
          type="button"
          onClick={() => {
            J(!join);
            M("");
          }}
        >
          {join ? "Already registered? Sign in" : "New here? Create account"}
        </button>
        <p role="alert">{msg}</p>
      </form>
    </div>
  );
}
