const root = "https://www.ebi.ac.uk/europepmc/webservices/rest/";
const archive = new Map<string, { expires: number; value: any }>();
const clean = (text = "") =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(x?[\da-f]+);/gi, (_, s) =>
      String.fromCodePoint(
        parseInt(s.replace(/^x/i, ""), /^x/i.test(s) ? 16 : 10),
      ),
    )
    .replace(/\s+/g, " ")
    .trim();
export function sections(xml: string) {
  const rights =
    xml.match(/<permissions\b[^>]*>([\s\S]*?)<\/permissions>/)?.[1] || "";
  const license = rights.match(
    /https?:\/\/creativecommons.org\/licenses\/by\/[0-9.]+\//i,
  )?.[0];
  if (!license) throw Error("Cannot verify licence");
  const main = xml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)?.[1] || "";
  const body = main.replace(
    /<(fig|table-wrap|supplementary-material|boxed-text|media)\b[^>]*>[\s\S]*?<\/\1>/g,
    "",
  );
  const parts: string[][] = [];
  let title = "Main text";
  for (const m of body.matchAll(/<(title|p)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
    const s = clean(m[2]);
    if (!s) continue;
    if (m[1] === "title") {
      title = s;
      continue;
    }
    if (parts.at(-1)?.[0] !== title) parts.push([title]);
    parts.at(-1)!.push(s);
  }
  if (!parts.length) throw Error();
  return {
    parts,
    license,
    rights: clean(
      rights.match(/<copyright-statement>(.*?)<\/copyright-statement>/)?.[1],
    ),
  };
}
export async function research(kind: string, term: string) {
  const q = term
    .replace(/[^\p{L}\p{N} -]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (q.length < 2) return [];
  const key = kind + q;
  const old = archive.get(key);
  if (old && old.expires > Date.now()) return old.value;
  let value;
  if (kind === "papers") {
    const marine =
      "(TITLE_ABS:marine OR TITLE_ABS:ocean OR TITLE_ABS:seawater OR TITLE_ABS:sea OR TITLE_ABS:reef OR TITLE_ABS:coral OR TITLE_ABS:coastal)";
    const words = q
      .split(" ")
      .filter((w) => w.length > 1)
      .slice(0, 9);
    if (!words.length) return [];
    const query =
      words.map((w) => 'TITLE_ABS:"' + w + '"').join(" AND ") +
      ' AND OPEN_ACCESS:Y AND HAS_FT:Y AND LICENSE:"cc by" AND ' +
      marine;
    const r = await fetch(
      root +
        "search?format=json&pageSize=10&resultType=core&query=" +
        encodeURIComponent(query),
      { signal: AbortSignal.timeout(21000) },
    );
    if (!r.ok) throw Error();
    const json = await r.json();
    value = json.resultList.result
      .filter(
        (x: any) =>
          /^PMC\d+$/.test(x.pmcid) &&
          x.abstractText &&
          x.license?.toLowerCase() === "cc by",
      )
      .map((x: any) => ({
        id: x.pmcid,
        title: clean(x.title),
        journal: x.journalInfo?.journal?.title || x.journalTitle,
        year: x.pubYear,
        authors: x.authorString,
        doi: x.doi,
        abstract: clean(x.abstractText),
      }));
  } else {
    if (!/^PMC\d+$/.test(q)) throw Error();
    async function load(url: string, ms: number) {
      const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
      if (!r.ok) throw Error();
      const body = await r.text();
      if (body.length > 8000000 || !body.includes(">" + q + "</article-id>"))
        throw Error();
      return sections(body);
    }
    try {
      value = await load(root + q + "/fullTextXML", 30000);
    } catch {
      value = {
        ...(await load(
          "https://pmc-oa-opendata.s3.amazonaws.com/" +
            q +
            ".1/" +
            q +
            ".1.xml",
          25000,
        )),
        archiveVersion: true,
      };
    }
  }
  if (archive.size >= 25) archive.delete(archive.keys().next().value!);
  archive.set(key, { value, expires: Date.now() + 1800000 });
  return value;
}
