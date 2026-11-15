/**
 * Pulls openly licensed photos (CC0 / CC BY / CC BY-SA only) from Wikimedia
 * Commons for each demo car, converts them to WebP, and records the credit
 * in seed/photo-credits.json. The site shows credits automatically.
 *
 *   npm run photos:fetch
 *
 * Re-run any time. Cars with no suitable photo keep their studio stand-in.
 * Never hotlinks: every file is downloaded into public/stock/<slug>/.
 */
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const API = "https://commons.wikimedia.org/w/api.php";
const UA = "BravoMotorsDemo/1.0 (seed photo fetcher)";
const OK = /^(cc0|cc[- ]by(-sa)?[- ]?\d|cc[- ]by(-sa)?$|public domain|pd)/i;

const seed = await readFile(path.join(ROOT, "seed/cars.ts"), "utf8");
const cars = [...seed.matchAll(/n: (\d+), make: "([^"]+)", model: "([^"]+)", variant: "([^"]+)", year: (\d+)/g)].map((m) => ({ n: +m[1], make: m[2], model: m[3], variant: m[4], year: +m[5] }));
const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const credits = JSON.parse(await readFile(path.join(ROOT, "seed/photo-credits.json"), "utf8").catch(() => "{}"));

async function search(q) {
  const u = new URL(API);
  Object.entries({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrsearch: `${q} filetype:bitmap`, gsrlimit: "20", prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: "1600" }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { headers: { "user-agent": UA } });
  if (!r.ok) throw new Error(`Commons ${r.status}`);
  const j = await r.json();
  return Object.values(j.query?.pages ?? {}).map((p) => ({ title: p.title, info: p.imageinfo?.[0] })).filter((x) => x.info && x.info.width >= 1200 && x.info.width > x.info.height);
}

for (const c of cars) {
  const slug = `${slugify(`${c.year} ${c.make} ${c.model} ${c.variant}`)}-${4820 + c.n}`;
  if (credits[slug]?.length) { console.log(`✓ ${slug} (already has photos)`); continue; }
  try {
    const hits = (await search(`${c.make} ${c.model}`)).filter((h) => OK.test(h.info.extmetadata?.LicenseShortName?.value ?? ""));
    const pick = hits.slice(0, 3);
    if (!pick.length) { console.log(`– ${slug}: no openly licensed photo found, keeping stand-in`); continue; }
    const dir = path.join(ROOT, "public/stock", slug);
    await mkdir(dir, { recursive: true });
    credits[slug] = [];
    for (const [i, h] of pick.entries()) {
      const buf = Buffer.from(await (await fetch(h.info.thumburl, { headers: { "user-agent": UA } })).arrayBuffer());
      await sharp(buf).resize(1600, 1067, { fit: "cover" }).webp({ quality: 80 }).toFile(path.join(dir, `${i + 1}.webp`));
      const md = h.info.extmetadata;
      credits[slug].push({
        author: (md.Artist?.value ?? "Unknown").replace(/<[^>]+>/g, "").trim(),
        license: md.LicenseShortName?.value ?? "",
        source: h.info.descriptionurl,
        file: h.title,
      });
    }
    console.log(`✓ ${slug}: ${pick.length} photo(s)`);
  } catch (e) {
    console.log(`× ${slug}: ${e.message}`);
  }
}
await writeFile(path.join(ROOT, "seed/photo-credits.json"), JSON.stringify(credits, null, 2));
console.log("Credits written to seed/photo-credits.json. Restart the dev server to see them.");
