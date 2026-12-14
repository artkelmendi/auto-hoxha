// Frame-time check on a 4x-throttled phone viewport: node tools/perf.mjs [base-url]
// Phone 390×844 @2x, CPU slowed 4× (a mid-range phone). Reports fps, median and 95th-percentile
// frame time, and frames slower than 50 ms.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3083/";
const OUT = process.argv[3] ?? "shots";
const PAGES = [
  { name: "home", path: "" },
  { name: "katalogu", path: "katalogu/" },
  { name: "produkt", path: "katalogu/ambient-light-220-ngjyra/" },
  { name: "produkt2", path: "katalogu/kapake-inoks-pasqyre-mercedes/" },
  { name: "punishtja", path: "punishtja/" },
  { name: "punet", path: "punet/" },
  { name: "porosit", path: "si-porosit/" },
  { name: "kontakt", path: "kontakt/" },
];
const PORT = 9352;
const root = path.join(process.env.LOCALAPPDATA, "ms-playwright");
const shell = fs.readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()
  .map((d) => path.join(root, d, "chrome-headless-shell-win64", "chrome-headless-shell.exe")).find((p) => fs.existsSync(p));
if (!shell) throw new Error("chrome-headless-shell not found");
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ah-"));
const chrome = spawn(shell, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50 && !targets; i++) { await sleep(200); targets = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json()).catch(() => null); }
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map(); const logs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + m.params.exceptionDetails.exception?.description);
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") logs.push("ERR " + m.params.entry.text + " " + (m.params.entry.url ?? ""));
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const shot = async (file) => { const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 88 }); fs.writeFileSync(path.join(OUT, file), Buffer.from(r.data, "base64")); console.log(file); };
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setUserAgentOverride", { userAgent: IPHONE });
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setCPUThrottlingRate", { rate: 4 });
// frame times over 4 s, at rest (intro + ring) and while scrolling down the page
const probe = (scroll) => `new Promise(res => { const t = []; let last = performance.now(); const end = last + 4000;
  (function f(now) { t.push(now - last); last = now; ${scroll ? "scrollBy(0, 14);" : ""} if (now < end) requestAnimationFrame(f); else {
    t.shift(); t.sort((a, b) => a - b); const p = q => t[Math.floor(q * (t.length - 1))];
    res({ fps: +(t.length / 4).toFixed(1), p50: +p(.5).toFixed(1), p95: +p(.95).toFixed(1), over50ms: t.filter(x => x > 50).length }); } })(last); })`;
for (const p of PAGES) {
  await send("Page.navigate", { url: BASE + p.path });
  await sleep(2500);
  const kb = await send("Runtime.evaluate", { expression: `(() => { const r = performance.getEntriesByType("resource"), n = performance.getEntriesByType("navigation")[0]; const sum = (f) => Math.round(r.filter(f).reduce((a, e) => a + (e.encodedBodySize || 0), 0) / 1024); return { total: Math.round((n.encodedBodySize + r.reduce((a, e) => a + (e.encodedBodySize || 0), 0)) / 1024), js: sum((e) => e.name.endsWith(".js")), img: sum((e) => e.initiatorType === "img"), font: sum((e) => /woff2/.test(e.name)) }; })()`, returnByValue: true });
  const wide = await send("Runtime.evaluate", { expression: `[...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".scroller,.strip,.sheet,.menu-sheet,.buy-bar")).slice(0, 3).map(e => e.tagName + "." + String(e.className).slice(0, 40))`, returnByValue: true });
  if (process.env.LIST) {
    const imgs = await send("Runtime.evaluate", { expression: `performance.getEntriesByType("resource").filter(e => e.initiatorType === "img").map(e => e.name.split("/").pop() + " " + Math.round(e.encodedBodySize / 1024))`, returnByValue: true });
    console.log(" ", imgs.result.value.join(" | "));
  }
  console.log(p.name.padEnd(9), "first-screen KB", JSON.stringify(kb.result.value), "too wide:", JSON.stringify(wide.result.value));
  const rest = await send("Runtime.evaluate", { expression: probe(false), awaitPromise: true, returnByValue: true });
  const scr = await send("Runtime.evaluate", { expression: probe(true), awaitPromise: true, returnByValue: true });
  console.log(p.name.padEnd(9), "rest", JSON.stringify(rest.result.value), " scroll", JSON.stringify(scr.result.value));
}
ws.close(); chrome.kill();
