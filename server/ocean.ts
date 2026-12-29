import { research } from "./research.ts";
import type { Express } from "express";
import { rateLimit } from "express-rate-limit";
import type { Subject } from "../src/subjects.ts";
const cache = new Map<string, { until: number; data: any }>();
async function get(url: string) {
  const cached = cache.get(url);
  if (cached && cached.until > Date.now()) return cached.data;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(14000),
    headers: {
      "User-Agent":
        process.env.MERIDIAN_AGENT ||
        "MeridianFieldGuide/1.0 (local marine education app)",
      Accept: "application/json",
    },
  });
  if (res.status === 204) return [];
  if (!res.ok) throw Error("Source unavailable");
  const data = await res.json();
  if (cache.size >= 100) cache.delete(cache.keys().next().value!);
  cache.set(url, { data, until: Date.now() + 1800000 });
  return data;
}
const wiki =
  "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&";
const marineTerms =
  /\b(marine|ocean\w*|seas?|saltwater|seawater|coast\w*|tidal|tides|estuar\w+|benthic|pelagic|abyss\w+|hadal|reefs?|corals?|kelp|seagrass|mangroves?|whales?|cetaceans?|dolphins?|sharks?|jellyfish|octopus\w*|cephalopod\w*|squid|pinnipeds?|bioluminescen\w+|hydrothermal vents?|plankton\w*)\b/i;
const irrelevant =
  /\b(disambiguation|football|basketball|soccer|cartoons?|film|movies?|television|anime|fictional|video games?|software|emulator|album|musician|novel|sports team|roller coaster|comics?|drilling rig|band|song|popular culture|cyclone|singer|sitcom|animated series|topics referred to|ships?|navy|submarine|aquarium trade simulator)\b/i;
export function marinePage(p: any) {
  const summary = [
    p.title,
    p.description,
    (p.extract || "").split(/(?<=\.)\s/)[0],
  ].join(" ");
  return (
    !/river dolphin|freshwater/i.test(p.title + " " + p.description) &&
    !irrelevant.test(summary) &&
    marineTerms.test(summary + " " + (p.extract || "").slice(0, 430))
  );
}
export async function marineSearch(q: string) {
  if (irrelevant.test(q)) return [];
  const d = await get(
    wiki +
      "generator=search&gsrsearch=" +
      encodeURIComponent(q) +
      "&gsrlimit=10&prop=pageimages%7Cdescription%7Cextracts&exintro=1&explaintext=1&exlimit=10&exchars=550&pithumbsize=640",
  );
  if (d.error) throw Error();
  return (d.query?.pages || [])
    .filter(marinePage)
    .sort((a: any, b: any) => a.index - b.index)
    .map(meta);
}
function meta(p: any) {
  const file = p.thumbnail?.source;
  return {
    id: p.pageid + 1000,
    name: p.title,
    hook: p.description || "Wikipedia article",
    photo:
      typeof file === "string" &&
      /^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(file)
        ? file
        : undefined,
  };
}
export function splitText(text: string) {
  const sections: string[][] = [["Overview"]];
  for (const line of text
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean)) {
    const h = line.match(/^=+\s*(.*?)\s*=+$/);
    if (!h) sections.at(-1)!.push(line);
    else if (
      /^(see also|references|notes|external links|further reading|bibliography|citations)$/i.test(
        h[1],
      )
    )
      break;
    else sections.push([h[1]]);
  }
  return sections.filter((a) => a.length > 1);
}
export async function guide(id: number): Promise<Subject> {
  if (!Number.isSafeInteger(id) || id < 1001 || id > 9999999999) throw Error();
  const data = await get(
    wiki +
      "pageids=" +
      (id - 1000) +
      "&prop=extracts%7Cpageimages%7Cdescription&pithumbsize=960&explaintext=1&redirects=1",
  );
  const p = data.query.pages[0];
  if (!p?.extract || p.ns !== 0) throw Error();
  const chapters = splitText(p.extract);
  if (!chapters.length) throw Error();
  return {
    ...meta(p),
    id,
    latin: "Wikipedia contributors",
    depth: -1,
    zone: "Online field guide",
    pins: [],
    chapters,
    sources: [
      ["Wikipedia · " + p.title, "https://en.wikipedia.org/?curid=" + p.pageid],
      [
        "CC BY-SA 4.0 · Text regrouped by section",
        "https://creativecommons.org/licenses/by-sa/4.0/",
      ],
    ],
  };
}
export function ocean(app: Express) {
  app.get(
    "/api/ocean/:kind",
    rateLimit({ windowMs: 60000, limit: 65 }),
    async (req, res) => {
      const kind = req.params.kind,
        q = String(req.query.q || "")
          .trim()
          .slice(0, 120);
      if (!q) return void res.status(400).json({ error: "Enter a name" });
      const term = encodeURIComponent(q);
      try {
        if (kind === "papers" || kind === "paper")
          return void res.json(await research(kind, q));
        if (kind === "search") return void res.json(await marineSearch(q));
        if (kind === "observations") {
          const d = await get(
            "https://api.obis.org/v3/occurrence?scientificname=" +
              term +
              "&size=60",
          );
          return void res.json({
            total: d.total,
            records: (d.results || [])
              .filter(
                (x: any) =>
                  !x.absence &&
                  Number.isFinite(x.decimalLatitude) &&
                  Number.isFinite(x.decimalLongitude),
              )
              .map((x: any) => ({
                lat: x.decimalLatitude,
                lng: x.decimalLongitude,
                year: x.date_year,
                place: x.country || x.locality,
                depth: x.minimumDepthInMeters ?? x.depth,
                dataset: x.dataset_id,
              })),
          });
        }
        if (kind === "topic") {
          const d = await get(
            wiki +
              "titles=" +
              term +
              "&prop=extracts&explaintext=1&redirects=1",
          );
          const article = d.query?.pages?.[0];
          if (!article?.extract || article.ns !== 0 || !marinePage(article))
            throw Error();
          return void res.json({ chapters: splitText(article.extract) });
        }
        if (kind === "guide") return void res.json(await guide(Number(q)));
        if (kind === "taxonomy") {
          const d = await get(
            "https://www.marinespecies.org/rest/AphiaRecordsByName/" +
              term +
              "?like=false&marine_only=true",
          );
          return void res.json(
            d
              .filter((x: any) => x.status === "accepted")
              .slice(0, 4)
              .map((x: any) => ({
                id: x.AphiaID,
                name: x.scientificname,
                path: [x.kingdom, x.phylum, x.class, x.order, x.family, x.genus]
                  .filter(Boolean)
                  .join(" › "),
              })),
          );
        }
        if (kind === "models") {
          const d = await get(
            "https://api.sketchfab.com/v3/search?type=models&q=" +
              term +
              "&count=5&restricted=false",
          );
          return void res.json(
            d.results
              .filter(
                (m: any) =>
                  !m.isAgeRestricted &&
                  !irrelevant.test(m.name) &&
                  !/\b(fantasy|sushi|mascot|cartoon|chibi|plush|pokemon|minecraft|roblox)\b/i.test(
                    m.name,
                  ) &&
                  /^[a-z0-9]+$/i.test(m.uid),
              )
              .map((m: any) => ({
                id: m.uid,
                name: m.name,
                thumb: m.thumbnails?.images?.find(
                  (i: any) => i.width >= 300 && i.width < 900,
                )?.url,
                by: m.user?.displayName,
              })),
          );
        }
        if (kind === "video") {
          if (!process.env.YOUTUBE_API_KEY) return void res.json([]);
          const d = await get(
            "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&safeSearch=strict&videoEmbeddable=true&maxResults=4&q=" +
              term +
              "%20marine%20biology&key=" +
              encodeURIComponent(process.env.YOUTUBE_API_KEY),
          );
          return void res.json(
            d.items
              .filter((v: any) => /^[\w-]{11}$/.test(v.id.videoId))
              .map((v: any) => ({
                id: v.id.videoId,
                name: v.snippet.title,
                by: v.snippet.channelTitle,
              })),
          );
        }
        res.sendStatus(404);
      } catch {
        res
          .status(503)
          .json({ error: "Online source unavailable. Please retry shortly." });
      }
    },
  );
}
