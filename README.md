# Meridian

Ocean-first visual learning app.  The first complete learning path follows a green sea turtle, from the nesting beach to the feeding ground. All source and illustrations needed to run it locally are included.

## Start in Windows

1. Install **Node.js 24 LTS** with npm. Extract the entire ZIP into a writable local directory. Use a short local path outside OneDrive.
2. Double-click **START-WINDOWS.cmd**. The first install requires internet access. Keep the terminal open.
3. Once Meridian is listening, open **http://localhost:3000**. Select **Sign in**, then **New here? Create account**. Local mode requires an email-shaped identifier and a password of at least ten characters. Use a unique test password. Local mode sends no mail.
4. Always return to the same address for unsynced drafts. Close the server with Ctrl+C. Reuse this extracted folder on future launches.

## Terminal setup

Run these in the directory containing package.json on Windows, Linux or macOS.

```sh
npm ci
npm run build
npm start
```

After editing, stop the previous process and run `npm run dev` to rebuild and launch. This command does a one-time build. Run `npm run check` to typecheck, build and run the isolated API tests. On PowerShell use npm.cmd if your execution policy prevents npm.ps1. The server serves both the React bundle and API. Opening index.html directly will not run the app.

## Online catalogue

Search for **Glaucus atlanticus** on the home page. Select the Wikipedia result and sign in. Choose Habitat in the chapter menu, add a note and bookmark the species. Reopen it under Saved discoveries. The 18 featured subjects are starting points. Online results use English Wikipedia and can include general or non-marine topics. Check titles and sources.

Meridian retrieves articles by page ID and builds chapter menus from section headings. The server caches up to 100 responses for 30 minutes in memory. The browser keeps opened guides in memory for the current session. Saved accounts retain the page ID, label, short description and thumbnail URL for visited guides, alongside bookmarks, notes and reading progress. Full online articles, model assets and videos are not copied into the study database. New online guides require network access.

Open **Explore further** at the end of a guide. WoRMS checks exact names, so scientific names work best. Community models come from Sketchfab and may be stylised or unavailable for embedding. Video lessons link to YouTube search by default. Set YOUTUBE_API_KEY on the server to enable in-app video search and embeds. Wikimedia footage runs independently when available. External searches send the search term to the selected service. Embedded media contacts the third-party host. Source coverage, rate limits and network restrictions can affect availability.

## Explore Meridian

Choose a category or search the home page. Sign in to study and save your work. Four interactive models cover the green sea turtle, giant manta ray, jellyfish and common octopus.

Open **Ocean Lab** to compare underwater colour, oxygen use and echolocation. Select **Begin descent** to explore five depth zones. Try the light, sonar and pressure controls and log an encounter. Return via **Resume dive**. Environmental values and encounters are illustrative simulations.

Models are simplified, local Three.js constructions. The controls demonstrate concepts without simulating measured physics. For software rendering or older devices, use the illustrated field notes if WebGL is unavailable.

## Upgrading from an earlier Meridian or Marine Atlas

Stop the previous server with Ctrl+C before starting Meridian. Extract this release separately. To retain existing local accounts and notes, first back up the old data folder with the server stopped, then copy the entire data folder into the new project root before starting it. The two versions use the same local database layout. Never run both against one folder. Retain the old directory until you confirm your notes are present.

## Try the first lesson

Choose Green sea turtle.

- Open 3D. Scroll or pinch closer, or choose Explore inside. Pause the motion, select an organ to change the viewing angle, then drag to rotate. The turtle, octopus, manta and jellyfish show selected processes in simplified schematic form. Organ locations and movements are simplified.
- Read a chapter and browse the accompanying photographs. Choose Watch footage when available. Media comes from Wikipedia and Wikimedia Commons on demand. Credits and licences are linked beneath each item.
- Highlight a passage with your cursor and press the highlighter. Open the notebook icon to write notes and inspect previous versions. A chapter is marked read when you move forward. The last chapter has a completion button. The selected chapter is remembered, not the exact pixel on the page.
- Open Field guide and choose a section from In-depth reading. Wikipedia text loads on demand for the current topic. The browser sends the article title to Wikipedia. Retrieved text stays in memory until reload. A request limit or connection issue may temporarily prevent loading. Retry later or read the bundled chapters.
- The floating guide finds and narrates matching passages locally. With an OpenAI server key it answers questions using the open subject. Voice output and optional dictation depend on browser speech support. Dictation may send audio to a browser vendor. Do not dictate confidential information.
- Account settings include export, draft comparison and sign out. Export is a readable JSON snapshot of the current study records. It does not include credentials or a full database backup.

- Browse the 18 marine subjects or return to saved discoveries from the homepage.

The default Express server runs a single embedded PostgreSQL database with PGlite under **data/atlas**. It needs no cloud accounts. Never put this folder in Git or a public directory. Do not delete it when updating. Shut down the server before backing up the entire data directory or copying it to another computer. Use one server process per data directory. Local mode has no self-service password recovery.

Notes are queued in an account-specific IndexedDB record as you type. A short idle interval triggers a revision-checked save. If the network fails while the editor is open, keep typing. Reconnect, or reopen the same browser profile and sign into the same account once the server is reachable. Check for **Saved** before switching devices. A server connection is needed to open the app. Clearing browser data, closing before the first local write, private browsing or device loss can destroy pending edits. Local drafts are not encrypted at rest. Use one editing tab per browser profile.

If two devices edit one note, the second save prompts **Compare drafts** in account settings. Copy any passages you need from both versions before selecting one. The last 20 synced note versions are retained per subject. Bookmarks and reading positions use the last successful write. There is no live collaborative editor. Reload to see changes from another device.

## Hosted configuration

Copy .env.example to .env only if you need custom settings. Keep all private keys outside the project. Never prefix secrets with VITE_. Restart after changing configuration.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | A PostgreSQL connection string, including Neon. Use TLS with certificate verification and a dedicated database user allowed to create tables. The tables are created at startup. An external database starts empty. Local accounts are not migrated automatically. |
| NODE_ENV | Set to production behind HTTPS. Production requires DATABASE_URL and uses secure cookies. |
| HOST and PORT | Defaults are 127.0.0.1 and 3000. A hosting service usually requires 0.0.0.0 and its assigned port. |
| PUBLIC_ORIGIN | Exact browser origin including scheme, without a trailing slash. Set this to the real HTTPS origin behind a proxy. |
| TRUST_PROXY | Set to 1 only behind one trusted reverse proxy that overwrites forwarded headers. |
| FIREBASE_WEB_CONFIG | Optional single-line JSON with public apiKey, authDomain, projectId and appId. Enables Firebase instead of local sign-in. |
| GOOGLE_APPLICATION_CREDENTIALS | Absolute path to a private Firebase Admin service-account JSON outside the repo or use application default credentials. |
| YOUTUBE_API_KEY | Optional YouTube Data API v3 search. Keep server-side and limit quota before hosting. |
| MERIDIAN_AGENT | Identify your deployment with a contact address for external API requests. |
| OPENAI_API_KEY and OPENAI_MODEL | Optional server-side Responses API. Only the question and the public subject guide are sent. Real requests can incur charges. No private study notes are passed. Configure provider budget limits before inviting users. |
| MEDIA_BASE | Optional HTTPS public CDN path without trailing slash. Upload the contents of public/art under this path to R2 or another object store. The login image is bundled. No upload credentials are needed by browsers. |

For Firebase enable email/password and Google providers and authorize the host in Firebase Authentication. Verify email before login. Use a fresh database when changing identity providers. The server does not link accounts by email automatically. Both modes issue a 30-day application cookie. Provider revocation does not immediately revoke an existing application session. Invalidate the corresponding sessions in the database when needed.

For cross-device access run the same app server at an HTTPS origin accessible to both devices. Setting DATABASE_URL alone does not publish the site. Use a paid plan with backups for important data. Schedule independent encrypted database exports and test restores. Keep the scientific catalog and original art under version control. Confirm hosting, provider privacy and content licensing before a public launch.

## Project map

| Path | Responsibility |
| --- | --- |
| src/Home.tsx | Public home page, filters and categories |
| src/Dive.tsx | Ocean expedition and observation log |
| src/Gallery.tsx | Three additional Three.js lessons |
| src/main.tsx | Marine navigation, account settings and scene controls |
| src/Login.tsx | Local and optional Firebase sign-in |
| src/Study.tsx | Reader, notebook, tutor and search |
| src/subjects.ts and src/turtle.ts | Curated lessons, references and marker coordinates |
| src/Model.tsx | Lazy-loaded Three.js model |
| src/FieldMedia.tsx and src/Life.tsx | Interactive explanations |
| src/sync.ts | Local drafts, queue, conflicts and reconnect |
| server/auth.ts | Identity checks, password hashing and session cookies |
| server/db.ts | Embedded and hosted PostgreSQL adapters |
| server/index.ts | API, saved versions and optional AI |
| tests/api.test.mjs | Local authorization and persistence checks |
| public/art | Locally served WebP illustrations |

## Scope

This first release is a working learning app, not a global scientific catalog. The turtle has nine chapters. Other subjects have short illustrated field notes. The featured guides are bundled with the build. Other articles load on demand. Scientific sources are linked from each entry. The bundled animal scenes are AI illustrations, not evidence of exact morphology, lighting or habitat. The turtle model, habitat route and depth controls are educational simplifications. The other subjects are shorter introductions. There is no automatic paper ingestion, vector search, global species database or live satellite feed. The voice guide uses browser speech and a passage matcher by default. Firebase, external PostgreSQL, remote storage and paid model calls require your configuration and separate testing.

Before a public deployment, review abuse prevention, accessible alternatives, feedback and moderation, licensing, content accuracy, account deletion, monitoring and recovery requirements. Use a shared rate limiter before scaling to multiple server instances.
