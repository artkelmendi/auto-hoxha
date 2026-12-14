// Post-build: Next 16.5's static export writes segment prefetch files in nested folders
// (route/__next.katalogu/$d$slug/__PAGE__.txt) but the browser requests them dot-joined
// (route/__next.katalogu.$d$slug.__PAGE__.txt), so static hosts like GitHub Pages answer 404
// and every link loses its prefetch. Copy each one to the name the browser asks for.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] ?? "out");
let n = 0;

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const f of files(full)) {
        const flat = path.relative(dir, f).split(path.sep).join(".");
        const target = path.join(dir, flat);
        if (!fs.existsSync(target)) {
          fs.copyFileSync(f, target);
          n++;
        }
      }
    } else if (e.name !== "_next") {
      walk(full);
    }
  }
}

walk(OUT);
console.log(`fix-export: ${n} prefetch files copied to dotted names`);
