// Builds content/map.json: a small street map around the shop from OpenStreetMap (ODbL).
// Run once: node tools/map.mjs   (the site never calls Overpass; it ships the generated paths)
import fs from "node:fs";

const site = JSON.parse(fs.readFileSync(new URL("../content/site.json", import.meta.url), "utf8"));
const { lat, lng } = site.geo;
const W = 1000, H = 700; // metres; the pin sits a little right of centre so the label fits left
const PX = 560, PY = 360;
const mLat = 111320, mLng = 111320 * Math.cos((lat * Math.PI) / 180);
const south = lat - (H - PY) / mLat, north = lat + PY / mLat;
const west = lng - PX / mLng, east = lng + (W - PX) / mLng;
const bbox = `${south},${west},${north},${east}`;

// OSM's main API returns every node/way in a small box as XML (fine for a one-off ~1 km² area).
const res = await fetch(`https://api.openstreetmap.org/api/0.6/map?bbox=${west},${south},${east},${north}`, {
  headers: { "user-agent": "auto-hoxha-site-map/1.0 (static map builder, one request)" },
});
if (!res.ok) throw new Error("OSM API " + res.status);
const xml = await res.text();
const nodes = new Map();
for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([\d.-]+)" lon="([\d.-]+)"(\/>|>([\s\S]*?)<\/node>)/g)) {
  nodes.set(m[1], { lat: +m[2], lon: +m[3], tags: tagsOf(m[5] || "") });
}
function tagsOf(body) {
  const t = {};
  for (const k of body.matchAll(/<tag k="([^"]+)" v="([^"]*)"\/>/g)) t[k[1]] = k[2].replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  return t;
}
const elements = [];
for (const [id, n] of nodes) if (n.tags.railway === "station") elements.push({ type: "node", id, lat: n.lat, lon: n.lon, tags: n.tags });
for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
  const geometry = [...m[2].matchAll(/<nd ref="(\d+)"\/>/g)].map((r) => nodes.get(r[1])).filter(Boolean);
  if (geometry.length > 1) elements.push({ type: "way", geometry, tags: tagsOf(m[2]) });
}
console.log(`OSM: ${nodes.size} nodes, ${elements.length} elements`);

const xy = (p) => [Math.round((p.lon - west) * mLng), Math.round((north - p.lat) * mLat)];
const path = (geom, close) => {
  let d = "", last = "";
  for (const [i, p] of geom.entries()) {
    const [x, y] = xy(p);
    const k = `${x} ${y}`;
    if (k === last) continue;
    d += (i ? "L" : "M") + k;
    last = k;
  }
  return close ? d + "Z" : d;
};
const area = (geom) => {
  let a = 0;
  for (let i = 0; i < geom.length; i++) {
    const [x1, y1] = xy(geom[i]), [x2, y2] = xy(geom[(i + 1) % geom.length]);
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
};

const MAJOR = /^(primary|secondary|trunk|tertiary)(_link)?$/;
const MINOR = /^(residential|unclassified|living_street|service|road)$/;
const out = { w: W, h: H, pin: { x: PX, y: PY }, major: [], minor: [], path: [], rail: [], buildings: "", green: "", water: [], station: null, names: [] };
const named = new Map();

for (const e of elements) {
  const t = e.tags || {};
  if (e.type === "node" && t.railway === "station") {
    const [x, y] = xy(e);
    out.station = { x, y, name: t.name || "Stacioni i trenit" };
    continue;
  }
  if (!e.geometry) continue;
  if (t.railway === "station" && !out.station) {
    const g = e.geometry, c = g.reduce((s, p) => [s[0] + p.lat, s[1] + p.lon], [0, 0]);
    const [x, y] = xy({ lat: c[0] / g.length, lon: c[1] / g.length });
    out.station = { x, y, name: t.name || "Stacioni i trenit" };
  } else if (t.building) {
    if (area(e.geometry) > 30) out.buildings += path(e.geometry, true);
  } else if (t.highway) {
    const d = path(e.geometry, false);
    if (MAJOR.test(t.highway)) out.major.push(d);
    else if (MINOR.test(t.highway)) out.minor.push(d);
    else if (/^(footway|pedestrian|path|steps)$/.test(t.highway)) out.path.push(d);
    if (t.name && (MAJOR.test(t.highway) || t.highway === "residential")) {
      const g = e.geometry, len = g.length;
      const prev = named.get(t.name);
      if (!prev || prev.len < len) named.set(t.name, { len, g });
    }
  } else if (t.railway) {
    out.rail.push(path(e.geometry, false));
  } else if (t.waterway) {
    out.water.push(path(e.geometry, false));
  } else if (t.leisure || t.landuse) {
    out.green += path(e.geometry, true);
  }
}

// street names: label the longest named streets along their middle segment
for (const [name, { g }] of [...named.entries()].sort((a, b) => b[1].len - a[1].len).slice(0, 4)) {
  const i = Math.max(0, Math.floor(g.length / 2) - 1);
  let [x1, y1] = xy(g[i]), [x2, y2] = xy(g[Math.min(i + 1, g.length - 1)]);
  if (x2 < x1) [x1, y1, x2, y2] = [x2, y2, x1, y1];
  const inside = (x, y) => x > 40 && x < W - 40 && y > 30 && y < H - 30;
  if (!inside((x1 + x2) / 2, (y1 + y2) / 2)) continue;
  out.names.push({ name, x: Math.round((x1 + x2) / 2), y: Math.round((y1 + y2) / 2), a: Math.round((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI) });
}

// The drawing ships as a static SVG file (lazy-loaded <img>); only the pin/station positions go to JSON.
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#f1f1f3"/>
<path d="${out.green}" fill="#e1e7dc"/>
${out.water.map((d) => `<path d="${d}" fill="none" stroke="#c9dbe6" stroke-width="10"/>`).join("")}
<path d="${out.buildings}" fill="#e2e2e7" stroke="#d5d5db" stroke-width="1"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${out.path.join("")}" stroke="#fbfbfc" stroke-width="3"/>
<path d="${out.minor.join("")}" stroke="#d3d3d9" stroke-width="10"/>
<path d="${out.major.join("")}" stroke="#c9c9d0" stroke-width="17"/>
<path d="${out.minor.join("")}" stroke="#ffffff" stroke-width="7"/>
<path d="${out.major.join("")}" stroke="#ffffff" stroke-width="13"/>
<path d="${out.rail.join("")}" stroke="#8b8c94" stroke-width="3"/>
<path d="${out.rail.join("")}" stroke="#f1f1f3" stroke-width="1.6" stroke-dasharray="6 8"/>
</g>
${out.names.map((n) => `<text x="${n.x}" y="${n.y}" transform="rotate(${n.a} ${n.x} ${n.y})" font-family="system-ui,sans-serif" font-size="15" font-weight="600" fill="#8b8c94" text-anchor="middle" dy="5" paint-order="stroke" stroke="#ffffff" stroke-width="4">${esc(n.name)}</text>`).join("")}
<text x="${W - 12}" y="${H - 10}" font-family="system-ui,sans-serif" font-size="12" fill="#8b8c94" text-anchor="end">© OpenStreetMap</text>
</svg>`;
fs.writeFileSync(new URL("../public/img/map.svg", import.meta.url), svg);
const file = new URL("../content/map.json", import.meta.url);
fs.writeFileSync(file, JSON.stringify({ w: W, h: H, pin: out.pin, station: out.station }));
console.log(`map.svg ${Math.round(svg.length / 1024)} KB: ${out.major.length} main roads, ${out.minor.length} streets, ${out.rail.length} rail, station: ${out.station ? JSON.stringify(out.station) : "none"}`);
console.log("names:", out.names.map((n) => n.name).join(" | "));
