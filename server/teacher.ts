import { profiles, labels, media } from "../src/profiles.ts";
import { guide, marineSearch } from "./ocean.ts";
import { subjects } from "../src/subjects.ts";
const patterns = [
  /where|habitat|range|distribution|live\b|found|location|depth/i,
  /food|feed|diet|\beat|hunt|prey/i,
  /breath|gill|lung|respir|oxygen|blowhole/i,
  /locomot|swim|\bmov|travel|propul/i,
  /behav|reproduc|matin|breed|life|social|baby|babies|offspring|migrat/i,
  /endanger|extinct|threat|protect|conserv|rare/i,
];
const stop =
  /^(?:how|the|do|can|does|they|its|where|why|what|when|which|from|have|about|tell|there|are|for|this|that|their|with|explain|much|these|and|give|some|such|into|live|lives|food|underwater|animals?|fish's|did|has|long|more|them|please|know|like|facts|who|get|use|eats?|breathe|swim|survive|work|works|way)$/i;
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/octopuses/g, "octopus")
    .replace(/jellyfishes/g, "jellyfish")
    .replace(/\b([a-z]+)s\b/g, (m, v) =>
      m.endsWith("us") || m.endsWith("ss") ? m : v,
    );
export async function evidence(q: string, current: string) {
  const norm = clean(q),
    topic = patterns.findIndex((p) => p.test(q));
  const words = (norm.match(/[a-z]{3,}/g) || []).filter((w) => !stop.test(w));
  const known = [...profiles.map((p) => p[0]), ...subjects.map((p) => p.name)]
    .sort((a, b) => b.length - a.length)
    .find((n) =>
      (" " + norm.replace(/[^a-z ]/g, " ") + " ").includes(
        " " + clean(n) + " ",
      ),
    );
  const phrase = words
    .filter((w) => !patterns.some((p) => p.test(w)))
    .join(" ");
  const alias = norm.match(
    /\b(octopus|dolphin|shark|coral reef|orca|whale|krill|seahorse|jellyfish|squid|sea turtle|bioluminescence|plankton|ocean acidification|ocean current|coral bleaching|coral|seal|manta ray|starfish|seagrass|kelp|anemone|anglerfish|clownfish|sea cucumber|sealion|sea lion)\b/,
  )?.[0];
  const here = subjects.find((s) => s.name === current);
  const chapter = here?.chapters.find(([title]) => title === q);
  if (chapter)
    return [
      {
        title: current + " · " + chapter[0],
        text: chapter.slice(1).join(" ").slice(0, 1350),
        url: here?.sources[0]?.[1] || "",
      },
    ];
  const name =
    known ||
    (alias && clean(current).includes(alias)
      ? current
      : alias &&
          phrase.split(" ").length > 1 &&
          /\b(camouflage|change|color|colour|sleep|heart|blood|pressure|sound|ink|light|glow|dark|leg|arm|teeth)\b/.test(
            phrase,
          )
        ? alias
        : phrase || alias) ||
    current;
  const i = profiles.findIndex((p) => clean(p[0]) === clean(name));
  const results: { title: string; text: string; url: string }[] = [];
  if (i >= 0) {
    const p = profiles[i],
      k = topic < 0 || !p[topic + 3] ? 2 : topic + 3;
    results.push({
      title:
        p[0] + " · " + (k === 2 ? "Overview" : labels[topic] || "Conservation"),
      text: p[k],
      url: "https://en.wikipedia.org/wiki/" + media[i][0],
    });
  }
  const local = subjects.find((s) => clean(s.name) === clean(name));
  function add(book: (typeof subjects)[number], remote: boolean) {
    const candidates = book.chapters
      .flatMap(([h, ...ps]) =>
        ps.flatMap((p) =>
          p.split(/(?<=[.!?])\s+(?=[A-Z])/).map((text) => {
            const line = (h + " " + text).toLowerCase();
            return {
              text,
              h,
              score:
                (patterns[topic]?.test(h) ? 5 : 0) +
                (patterns[topic]?.test(text) ? 6 : 0) +
                (topic === 2 && /breath|gills?|lungs?/i.test(text) ? 8 : 0) +
                (topic === 2 &&
                /blowhole|inhale|inhaling|gas exchange|diffus/i.test(text)
                  ? 5
                  : 0) +
                words.reduce(
                  (s, w) =>
                    s +
                    (line.includes(w)
                      ? clean(book.name).includes(w)
                        ? 1
                        : 6
                      : 0),
                  0,
                ),
            };
          }),
        ),
      )
      .filter((c) => c.text.length > 40)
      .sort((a, b) => b.score - a.score);
    if (candidates.length) {
      const a = candidates[0];
      results.push({
        title:
          book.name +
          " · " +
          a.h +
          (remote ? " · Wikipedia (CC BY-SA 4.0)" : " · Meridian"),
        text: candidates
          .filter((c) => c.h === a.h && (topic < 0 || c.score >= 5))
          .slice(0, 3)
          .map((c) => c.text)
          .join(" ")
          .slice(0, 1250),
        url: remote
          ? "https://en.wikipedia.org/?curid=" + (book.id - 1000)
          : book.sources[0]?.[1] || "",
      });
    }
  }
  if (local && !results.length) add(local, false);
  if (i >= 0 && topic >= 0 && profiles[i][topic + 3]) return results;
  const lookup = async () => {
    let hits = await marineSearch(name);
    if (!hits.length && alias && alias !== name)
      hits = await marineSearch(alias);
    const top =
      hits.find((h: { name: string }) => clean(h.name) === clean(name)) ||
      hits.find((h: { name: string }) => clean(h.name).includes(clean(name))) ||
      hits[0];
    if (top) add(await guide(top.id), true);
  };
  await Promise.race([
    lookup().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 8500).unref()),
  ]);
  return results.sort(
    (a, b) =>
      Number(b.title.includes("Wikipedia")) -
      Number(a.title.includes("Wikipedia")),
  );
}
