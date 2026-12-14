// Screenshots of the site with headless Chrome (DevTools protocol).
//   node tools/shots.mjs [base-url] [out-dir]
// desktop 1440×900 @1x, phone 390×844 @2x (mobile emulation).
// Each page: the first screen after the intro, then (full: true) the whole page with
// scroll reveals switched on and lazy photos loaded.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3083/";
const OUT = process.argv[3] ?? "shots";
const PAGES = [
  { name: "01-home", path: "", waits: [2600], full: true },
  { name: "02-katalogu", path: "katalogu/", waits: [900], full: true },
  { name: "02b-kategoria", path: "katalogu/difuzore-buze/", waits: [900], full: true },
  { name: "03-produkt", path: "katalogu/body-kit-r32-golf-5/", waits: [900], full: true },
  { name: "04-porosia", path: "katalogu/difuzor-r32-golf-5/", waits: [900], prep: `localStorage.setItem('hoxha:car','volkswagen/golf-5'); document.querySelector('#order-main button').click()`, after: 900 },
  { name: "05-punishtja", path: "punishtja/", waits: [900], full: true },
  { name: "06-punet", path: "punet/", waits: [900], full: true },
  { name: "07-si-porosit", path: "si-porosit/", waits: [900], full: true },
  { name: "08-kontakt", path: "kontakt/", waits: [900], full: true },
];
const REVEAL = `document.documentElement.classList.add('no-motion');
document.querySelectorAll('[data-reveal]').forEach(e=>{e.style.opacity=1;e.style.transform='none'});
document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
(async()=>{for(let y=0;y<document.body.scrollHeight;y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}
scrollTo(0,0);await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)));await new Promise(r=>setTimeout(r,300));})()`;
const PORT = 9351;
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
const shot = async (file, full = false) => {
  const opts = { format: "jpeg", quality: 84 };
  if (full) {
    const m = await send("Page.getLayoutMetrics");
    const { width, height } = m.cssContentSize;
    Object.assign(opts, { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(height, 16000), scale: 1 } });
  }
  const r = await send("Page.captureScreenshot", opts);
  fs.writeFileSync(path.join(OUT, file), Buffer.from(r.data, "base64"));
  console.log(file);
};
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
for (const dev of [
  { tag: "desktop", w: 1440, h: 900, s: 1, mobile: false, ua: "" },
  { tag: "phone", w: 390, h: 844, s: 2, mobile: true, ua: IPHONE },
]) {
  await send("Emulation.setUserAgentOverride", { userAgent: dev.ua });
  await send("Emulation.setTouchEmulationEnabled", { enabled: dev.mobile });
  // still pictures of the settled page: reduced motion skips the intro and the scroll reveals
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Emulation.setDeviceMetricsOverride", { width: dev.w, height: dev.h, deviceScaleFactor: dev.s, mobile: dev.mobile });
  for (const p of PAGES) {
    await send("Page.navigate", { url: BASE + p.path });
    for (let i = 0; i < 40; i++) { const r = await send("Runtime.evaluate", { expression: "document.readyState==='complete' && document.fonts.status==='loaded'", returnByValue: true }); if (r.result.value) break; await sleep(150); }
    await sleep(p.waits[0]);
    if (p.prep) {
      await send("Runtime.evaluate", { expression: p.prep });
      await sleep(p.after ?? 600);
    }
    await shot(`${p.name}-${dev.tag}.jpg`);
    if (p.full) {
      await send("Runtime.evaluate", { expression: REVEAL, awaitPromise: true });
      await sleep(400);
      await shot(`${p.name}-${dev.tag}-full.jpg`, true);
      await send("Emulation.setDeviceMetricsOverride", { width: dev.w, height: dev.h, deviceScaleFactor: dev.s, mobile: dev.mobile });
    }
  }
}
console.log(logs.length ? logs.join("\n") : "no console errors");
ws.close(); chrome.kill();
