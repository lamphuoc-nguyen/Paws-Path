// Builds the landmark dataset (one iconic landmark per country) from Wikipedia/Wikidata/Commons.
//
//   node scripts/landmarks/fetch-landmarks.mjs
//
// Input : scripts/landmarks/curated.tsv  (ISO2 <TAB> English Wikipedia title)
// Output: scripts/landmarks/landmarks.json            (full data + review flags)
//         backend-service/src/main/resources/db/migration/V26__seed_landmarks.sql
//
// Text comes from Wikipedia (CC BY-SA 4.0) and is attributed per row; photos come from
// Wikimedia Commons with their individual license + author stored per row.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, "../..");
const UA = "PawsPath-landmarks/1.0 (educational geography game; build-time data script)";
const OUT_JSON = path.join(DIR, "landmarks.json");
const OUT_SQL = path.join(ROOT, "backend-service/src/main/resources/db/migration/V26__seed_landmarks.sql");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Wikimedia APIs rate-limit bursts: pace every request and back off on 429/5xx (honouring Retry-After).
let lastRequest = 0;
async function getJson(url, tries = 7) {
    for (let i = 0; i < tries; i++) {
        const wait = lastRequest + 250 - Date.now();
        if (wait > 0) await sleep(wait);
        lastRequest = Date.now();
        try {
            const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
            if (r.status === 404) return null;
            if (r.status === 429 || r.status >= 500) {
                const retryAfter = Number(r.headers.get("retry-after")) || 0;
                await sleep(Math.max(retryAfter * 1000, 3000 * (i + 1)));
                continue;
            }
            if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
            return await r.json();
        } catch (e) {
            if (i === tries - 1) throw e;
            await sleep(1500 * (i + 1));
        }
    }
    throw new Error(`gave up after ${tries} tries: ${url}`);
}

async function sparql(q) {
    const j = await getJson("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q));
    return j?.results?.bindings ?? [];
}

const chunks = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

async function pool(items, n, fn) {
    const out = new Array(items.length);
    let next = 0;
    await Promise.all(
        Array.from({ length: n }, async () => {
            while (next < items.length) {
                const i = next++;
                out[i] = await fn(items[i], i);
            }
        })
    );
    return out;
}

const stripHtml = (s) => (s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

// ── 1. Countries: the curated ISO codes (UN members + observer states) → Wikidata items ──
// The curated list is authoritative; each code is looked up by P297, preferring the
// best-linked item so historical states that once used a code are ignored.
async function loadCountries(isos) {
    const rows = await sparql(`
SELECT ?c ?iso ?en ?vi ?links WHERE {
  VALUES ?iso { ${isos.map((i) => `"${i}"`).join(" ")} }
  ?c wdt:P297 ?iso; wikibase:sitelinks ?links.
  OPTIONAL { ?c rdfs:label ?en FILTER(LANG(?en) = "en") }
  OPTIONAL { ?c rdfs:label ?vi FILTER(LANG(?vi) = "vi") }
}`);
    const map = new Map();
    for (const r of rows) {
        const iso = r.iso.value.toUpperCase();
        const links = Number(r.links.value);
        if (!map.has(iso) || map.get(iso).links < links) {
            map.set(iso, { iso, qid: r.c.value.split("/").pop(), en: r.en?.value, vi: r.vi?.value, links });
        }
    }
    return map;
}

// ── 2. Resolve titles → Wikidata items ──────────────────────────────────────
async function resolveTitles(titles) {
    const result = new Map(); // requested title -> { title, qid }
    for (const batch of chunks(titles, 50)) {
        const url =
            "https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=" +
            encodeURIComponent(batch.join("|"));
        const j = await getJson(url);
        const alias = new Map();
        for (const n of j.query.normalized ?? []) alias.set(n.to, n.from);
        for (const r of j.query.redirects ?? []) alias.set(r.to, alias.get(r.from) ?? r.from);
        for (const p of Object.values(j.query.pages ?? {})) {
            const requested = alias.get(p.title) ?? p.title;
            if (p.missing !== undefined || !p.pageprops?.wikibase_item) continue;
            result.set(requested, { title: p.title, qid: p.pageprops.wikibase_item });
        }
    }
    return result;
}

async function getEntities(ids, props = "claims|labels|sitelinks") {
    const out = {};
    for (const batch of chunks([...new Set(ids)], 50)) {
        const j = await getJson(
            `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&languages=en|vi&props=${props}&ids=${batch.join("|")}`
        );
        Object.assign(out, j.entities);
    }
    return out;
}

const claimValues = (e, p) => (e.claims?.[p] ?? []).filter((c) => c.rank !== "deprecated").map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);

// ── 3. Commons image info (thumb, license, author) ──────────────────────────
async function imageInfo(files) {
    const out = new Map();
    for (const batch of chunks([...new Set(files)], 50)) {
        const j = await getJson(
            "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&titles=" +
                encodeURIComponent(batch.map((f) => "File:" + f).join("|"))
        );
        const alias = new Map((j.query.normalized ?? []).map((n) => [n.to, n.from]));
        for (const p of Object.values(j.query.pages ?? {})) {
            const ii = p.imageinfo?.[0];
            if (!ii) continue;
            const req = (alias.get(p.title) ?? p.title).replace(/^File:/, "");
            const md = ii.extmetadata ?? {};
            out.set(req, {
                thumb: ii.thumburl ?? ii.url,
                page: ii.descriptionurl,
                license: stripHtml(md.LicenseShortName?.value) || null,
                artist: stripHtml(md.Artist?.value).slice(0, 200) || null,
            });
        }
    }
    return out;
}

// ── 4. Wikipedia summaries ──────────────────────────────────────────────────
async function summary(lang, title) {
    if (!title) return null;
    const j = await getJson(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`);
    if (!j || j.type === "disambiguation") return null;
    return { text: j.extract ?? null, url: j.content_urls?.desktop?.page ?? null };
}

// ── 5. Fallback: most-linked heritage site in the country (no slow property paths) ─
async function fallbackFor(countryQid) {
    const rows = await sparql(`
SELECT ?item ?l WHERE {
  ?item wdt:P17 wd:${countryQid}; wdt:P1435 ?h; wdt:P625 ?c; wdt:P18 ?i; wikibase:sitelinks ?l.
} ORDER BY DESC(?l) LIMIT 1`);
    return rows[0]?.item.value.split("/").pop() ?? null;
}

// ── main ────────────────────────────────────────────────────────────────────
// `--only=CL,DM` re-fetches just those countries and merges them into the existing landmarks.json.
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice(7).toUpperCase().split(",").filter(Boolean)) : null;

const curated = fs
    .readFileSync(path.join(DIR, "curated.tsv"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => {
        const [iso, title] = l.split("\t").map((s) => s.trim());
        return { iso: iso.toUpperCase(), title };
    })
    .filter((c) => !only || only.has(c.iso));

console.log("Loading countries…");
const countries = await loadCountries(curated.map((c) => c.iso));
const unknown = curated.map((c) => c.iso).filter((i) => !countries.has(i));
const dupes = curated.map((c) => c.iso).filter((v, i, a) => a.indexOf(v) !== i);
console.log(`curated: ${curated.length}, resolved countries: ${countries.size}, unknown ISO: ${unknown.join(",") || "-"}, duplicates: ${dupes.join(",") || "-"}`);

console.log("Resolving titles…");
// A curated "title" may also be a Wikidata id when the enwiki title redirects elsewhere:
// "Q1072369" or "Q1072369|Roi Mata" (the article to take the English summary from).
const pinned = (s) => /^(Q\d+)(?:\|(.+))?$/.exec(s);
const resolved = await resolveTitles(curated.map((c) => c.title).filter((t) => !pinned(t)));

const rows = curated
    .filter((c) => countries.has(c.iso))
    .map((c) => {
        const pin = pinned(c.title);
        return {
            ...c,
            country: countries.get(c.iso),
            qid: pin ? pin[1] : resolved.get(c.title)?.qid ?? null,
            summaryTitle: pin?.[2] ?? null,
            flags: [],
        };
    });

for (const r of rows.filter((r) => !r.qid)) {
    r.flags.push(`title not found: "${r.title}" → fallback`);
    r.qid = await fallbackFor(r.country.qid);
    if (!r.qid) r.flags.push("no fallback found");
}

console.log("Fetching Wikidata entities…");
const entities = await getEntities(rows.filter((r) => r.qid).map((r) => r.qid));
const classIds = [];
for (const r of rows) {
    const e = r.qid && entities[r.qid];
    if (!e) continue;
    const cls = claimValues(e, "P31")[0]?.id;
    if (cls) classIds.push(cls);
}
const classEntities = await getEntities(classIds, "labels");

const files = [];
for (const r of rows) {
    const e = r.qid && entities[r.qid];
    if (!e) continue;
    const coord = claimValues(e, "P625")[0];
    const image = claimValues(e, "P18")[0];
    const inCountry = claimValues(e, "P17").map((v) => v.id);
    const cls = claimValues(e, "P31")[0]?.id;
    Object.assign(r, {
        nameEn: e.labels?.en?.value ?? r.title,
        nameVi: e.labels?.vi?.value ?? null,
        lat: coord?.latitude ?? null,
        lng: coord?.longitude ?? null,
        imageFile: image ?? null,
        enTitle: e.sitelinks?.enwiki?.title ?? r.summaryTitle,
        viTitle: e.sitelinks?.viwiki?.title ?? null,
        categoryEn: cls ? classEntities[cls]?.labels?.en?.value ?? null : null,
        categoryVi: cls ? classEntities[cls]?.labels?.vi?.value ?? null : null,
    });
    if (image) files.push(image);
    if (coord == null) r.flags.push("no coordinates");
    if (!image) r.flags.push("no image");
    if (!inCountry.includes(r.country.qid)) r.flags.push(`P17 is ${inCountry.join(",") || "empty"}, not ${r.country.qid}`);
}

console.log("Fetching image metadata…");
const images = await imageInfo(files);

console.log("Fetching summaries…");
await pool(rows, 6, async (r) => {
    if (!r.qid) return;
    const [en, vi] = await Promise.all([summary("en", r.enTitle), summary("vi", r.viTitle)]);
    r.descriptionEn = en?.text ?? null;
    r.wikipediaEn = en?.url ?? null;
    r.descriptionVi = vi?.text ?? null;
    r.wikipediaVi = vi?.url ?? null;
    const img = r.imageFile ? images.get(r.imageFile) : null;
    r.imageUrl = img?.thumb ?? null;
    r.imagePage = img?.page ?? null;
    r.imageLicense = img?.license ?? null;
    r.imageArtist = img?.artist ?? null;
    if (!r.descriptionEn) r.flags.push("no English summary");
    if (!r.descriptionVi) r.flags.push("no Vietnamese summary");
});

const fetched = rows
    .filter((r) => r.qid && r.lat != null)
    .map((r) => ({
        iso: r.iso,
        countryEn: r.country.en,
        countryVi: r.country.vi ?? null,
        wikidata: r.qid,
        nameEn: r.nameEn,
        nameVi: r.nameVi,
        categoryEn: r.categoryEn,
        categoryVi: r.categoryVi,
        lat: Number(r.lat.toFixed(6)),
        lng: Number(r.lng.toFixed(6)),
        descriptionEn: r.descriptionEn,
        descriptionVi: r.descriptionVi,
        wikipediaEn: r.wikipediaEn,
        wikipediaVi: r.wikipediaVi,
        imageUrl: r.imageUrl,
        imagePage: r.imagePage,
        imageLicense: r.imageLicense,
        imageArtist: r.imageArtist,
        flags: r.flags,
    }));

const droppedIsos = rows.filter((r) => !(r.qid && r.lat != null)).map((r) => r.iso);
const previous = only && fs.existsSync(OUT_JSON) ? JSON.parse(fs.readFileSync(OUT_JSON, "utf8")) : [];
const fetchedIsos = new Set(fetched.map((d) => d.iso));
const data = [...previous.filter((d) => !fetchedIsos.has(d.iso)), ...fetched].sort((a, b) => a.iso.localeCompare(b.iso));

fs.writeFileSync(OUT_JSON, JSON.stringify(data, null, 2) + "\n");

// ── SQL migration ───────────────────────────────────────────────────────────
const q = (v) => (v == null ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
const values = data
    .map((d) =>
        `(${[d.iso, d.countryEn, d.countryVi, d.wikidata, d.nameEn, d.nameVi, d.categoryEn, d.categoryVi, d.lat, d.lng,
            d.descriptionEn, d.descriptionVi, d.wikipediaEn, d.wikipediaVi, d.imageUrl, d.imagePage, d.imageLicense, d.imageArtist]
            .map(q)
            .join(", ")})`
    )
    .join(",\n");

const sql = `-- One iconic landmark per country (UN members + observer states), for the 3D globe.
-- Generated by scripts/landmarks/fetch-landmarks.mjs from Wikidata/Wikipedia/Wikimedia Commons.
-- Descriptions: Wikipedia, CC BY-SA 4.0 (source URL per row). Photos: per-row Commons license/author.

CREATE TABLE IF NOT EXISTS landmarks (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_iso2    CHAR(2)          NOT NULL,
    country_name_en VARCHAR(120)     NOT NULL,
    country_name_vi VARCHAR(120),
    wikidata_id     VARCHAR(20)      NOT NULL,
    name_en         VARCHAR(255)     NOT NULL,
    name_vi         VARCHAR(255),
    category_en     VARCHAR(120),
    category_vi     VARCHAR(120),
    latitude        DOUBLE PRECISION NOT NULL,
    longitude       DOUBLE PRECISION NOT NULL,
    description_en  TEXT,
    description_vi  TEXT,
    wikipedia_en    TEXT,
    wikipedia_vi    TEXT,
    image_url       TEXT,
    image_page_url  TEXT,
    image_license   VARCHAR(120),
    image_artist    VARCHAR(255),
    CONSTRAINT uq_landmarks_country UNIQUE (country_iso2)
);

INSERT INTO landmarks (country_iso2, country_name_en, country_name_vi, wikidata_id, name_en, name_vi, category_en, category_vi,
                       latitude, longitude, description_en, description_vi, wikipedia_en, wikipedia_vi,
                       image_url, image_page_url, image_license, image_artist)
VALUES
${values}
ON CONFLICT (country_iso2) DO NOTHING;
`;
fs.writeFileSync(OUT_SQL, sql);

const flagged = data.filter((d) => d.flags.length);
console.log(`\nWrote ${data.length} landmarks → ${path.relative(ROOT, OUT_JSON)}, ${path.relative(ROOT, OUT_SQL)}`);
console.log(`Dropped (no item/coords): ${droppedIsos.join(",") || "-"}`);
console.log(`Flagged for review: ${flagged.length}`);
for (const d of flagged.filter((d) => !only || fetchedIsos.has(d.iso))) console.log(`  ${d.iso} ${d.nameEn}: ${d.flags.join("; ")}`);
