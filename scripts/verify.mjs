import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const appDataDir = path.resolve(process.cwd(), "data", "gem");

const expectedFiles = [
  "museum_overview.json",
  "zones_and_galleries.json",
  "navigation_graph.json",
  "artifacts.json",
  "faqs_and_quizzes.json",
  "itineraries_and_personas.json",
  "navigation_benchmarks.json",
];

// 1. Validate all 7 JSON files exist and parse cleanly
for (const file of expectedFiles) {
  const appRaw = fs.readFileSync(path.join(appDataDir, file), "utf8");
  JSON.parse(appRaw);
}

const zones = JSON.parse(fs.readFileSync(path.join(appDataDir, "zones_and_galleries.json"), "utf8"));
const nav = JSON.parse(fs.readFileSync(path.join(appDataDir, "navigation_graph.json"), "utf8"));
const artifacts = JSON.parse(fs.readFileSync(path.join(appDataDir, "artifacts.json"), "utf8"));
const faqs = JSON.parse(fs.readFileSync(path.join(appDataDir, "faqs_and_quizzes.json"), "utf8"));

// 2. Referential integrity
const zoneIds = new Set(zones.zones.map((z) => z.id));
for (const art of artifacts.artifacts) {
  assert.ok(zoneIds.has(art.zone_id), `Artifact ${art.id} references unknown zone ${art.zone_id}`);
  assert.ok(art.audio_en.length > 10 && art.audio_ar.length > 10, `Missing audio script on ${art.id}`);
}
assert.equal(artifacts.artifacts.length, 17, "Expected 17 artifacts");
assert.equal(faqs.faqs.length, 20, "Expected 20 FAQs");
assert.equal(faqs.quizzes.length, 10, "Expected 10 quizzes");

const navNodeIds = new Set(nav.nodes.map((n) => n.id));
for (const edge of nav.edges) {
  assert.ok(navNodeIds.has(edge.from), `Unknown edge.from: ${edge.from}`);
  assert.ok(navNodeIds.has(edge.to), `Unknown edge.to: ${edge.to}`);
}

// 3. Step-free Dijkstra self-check (R4: zero inaccessible edges)
function stepFreePath(start, goal) {
  const adj = new Map(nav.nodes.map((n) => [n.id, []]));
  for (const e of nav.edges) {
    if (!e.step_free) continue;
    adj.get(e.from).push({ to: e.to, w: e.est_walk_minutes, e });
    adj.get(e.to).push({ to: e.from, w: e.est_walk_minutes, e });
  }
  const dist = new Map([[start, 0]]);
  const prev = new Map();
  const unvisited = new Set(navNodeIds);
  while (unvisited.size) {
    let cur = null;
    let best = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < best) { best = d; cur = id; }
    }
    if (!cur || cur === goal) break;
    unvisited.delete(cur);
    for (const nb of adj.get(cur)) {
      const alt = best + nb.w;
      if (alt < (dist.get(nb.to) ?? Infinity)) {
        dist.set(nb.to, alt);
        prev.set(nb.to, { id: cur, e: nb.e });
      }
    }
  }
  assert.ok(prev.has(goal), `No step-free path from ${start} to ${goal}`);
  let cur = goal;
  const edgesUsed = [];
  while (prev.has(cur)) {
    const p = prev.get(cur);
    edgesUsed.push(p.e);
    cur = p.id;
  }
  assert.ok(edgesUsed.every((e) => e.step_free), "Non-step-free edge leaked into step-free path!");
  return dist.get(goal);
}

const tutMinutes = stepFreePath("GATE2", "Z08");
const caveMinutes = stepFreePath("GATE2", "CAVE_01");
assert.ok(tutMinutes > 0 && caveMinutes > 0);

// 4. Bilingual grounded search & abstention check (R1)
const TOKEN_RE = /[\w\u0600-\u06FF]+/g;
const tok = (s) => new Set((s.toLowerCase().match(TOKEN_RE) ?? []).filter((t) => t.length > 1));
const score = (q, d) => {
  const qt = tok(q);
  const dt = tok(d);
  let hits = 0;
  for (const t of qt) if (dt.has(t)) hits++;
  return qt.size ? hits / qt.size : 0;
};
const search = (q) =>
  faqs.faqs
    .map((f) => ({ id: f.id, s: score(q, `${f.q_en} ${f.a_en} ${f.q_ar} ${f.a_ar}`) }))
    .filter((x) => x.s >= 0.25)
    .sort((a, b) => b.s - a.s);

assert.equal(search("Royal Mummies")[0]?.id, "FAQ-001", "EN search should match FAQ-001");
assert.equal(search("المومياوات الملكية")[0]?.id, "FAQ-001", "AR search should match FAQ-001");
assert.equal(search("Mars rover orbital launch").length, 0, "Out-of-scope query must abstain");

// 5. Verify every static asset in public/sw.js PRECACHE_URLS exists on disk
const swRaw = fs.readFileSync(path.resolve(process.cwd(), "public", "sw.js"), "utf8");
const precacheMatch = swRaw.match(/PRECACHE_URLS\s*=\s*\[([\s\S]*?)\]/);
assert.ok(precacheMatch, "Expected PRECACHE_URLS array in public/sw.js");
const precacheEntries = Array.from(precacheMatch[1].matchAll(/"([^"]+)"/g), (m) => m[1]);
const staticAssets = precacheEntries.filter((u) => !u.endsWith("/"));
assert.ok(staticAssets.length > 0, "Expected static assets in PRECACHE_URLS");
for (const asset of staticAssets) {
  const diskPath = path.join(process.cwd(), "public", asset.replace(/^\//, ""));
  assert.ok(fs.existsSync(diskPath), `Missing precached asset on disk: ${asset}`);
}

// 6. Offline completeness: every image in public/images and all 5 routes are precached,
//    and every literal /images/... path used in code exists on disk
const imageFiles = fs.readdirSync(path.join(process.cwd(), "public", "images"));
for (const img of imageFiles) {
  assert.ok(precacheEntries.includes(`/images/${img}`), `public/images/${img} is not precached in sw.js`);
}
for (const route of ["/", "/journey/", "/scroll/", "/map/", "/ask/"]) {
  assert.ok(precacheEntries.includes(route), `Route ${route} is not precached in sw.js`);
}
const codeFiles = ["app", "components", "lib"].flatMap((dir) =>
  fs.readdirSync(path.join(process.cwd(), dir), { recursive: true })
    .filter((f) => /\.(tsx?|css)$/.test(f))
    .map((f) => path.join(process.cwd(), dir, f))
);
for (const file of codeFiles) {
  for (const m of fs.readFileSync(file, "utf8").matchAll(/\/images\/([A-Za-z0-9_.-]+\.(?:jpg|png|webp|svg))/g)) {
    assert.ok(imageFiles.includes(m[1]), `${path.relative(process.cwd(), file)} references missing /images/${m[1]}`);
  }
}

console.log(`ALL CHECKS PASSED: 7 JSON files valid, 17 artifacts, 20 FAQs, 10 quizzes, ${staticAssets.length} SW assets verified (${imageFiles.length}/${imageFiles.length} images + 5 routes precached), step-free GATE2->Z08=${tutMinutes}m & GATE2->CAVE_01=${caveMinutes}m, EN/AR search + abstention OK.`);
