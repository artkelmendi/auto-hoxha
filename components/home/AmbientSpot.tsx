"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photo } from "@/lib/asset";
import { getProduct, lek } from "@/lib/data";
import { openOrder } from "@/lib/events";
import { Arrow, Shield, Wrench } from "@/components/Icons";

// Each swatch shows a real job of his in that colour (no recolouring of photos).
const SWATCHES = [
  { name: "E kuqe", hex: "#ff2a3a", img: "a6-ambient", car: "Audi A6" },
  { name: "E gjelbër", hex: "#25e07c", img: "e-class-ambient", car: "Mercedes E-Class" },
  { name: "Blu", hex: "#3159ff", img: "s-class-ambient", car: "Mercedes S-Class" },
  { name: "Vjollcë", hex: "#a53cff", img: "a6-2016c-ambient", car: "Audi A6" },
  { name: "Rozë", hex: "#ff4fa3", img: "a6-2016-ambient", car: "Audi A6 2016" },
  { name: "Qiell", hex: "#38c8ff", img: "a5-ambient", car: "Audi A5" },
];

export default function AmbientSpot() {
  const p = getProduct("ambient-light-220-ngjyra")!;
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));
  const touched = useRef(false);
  const stage = useRef<HTMLDivElement>(null);

  // cycles on its own while on screen, until someone taps a colour
  useEffect(() => {
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting && !touched.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setLoaded(new Set(SWATCHES.map((_, k) => k)));
        timer = window.setInterval(() => setI((x) => (x + 1) % SWATCHES.length), 2600);
      }
    }, { threshold: 0.35 });
    io.observe(stage.current!);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  const pick = (k: number) => {
    touched.current = true;
    setLoaded((s) => new Set(s).add(k));
    setI(k);
  };
  const s = SWATCHES[i];

  return (
    <section className="relative bg-[#0d0c10] text-white overflow-hidden on-red" aria-labelledby="amb-title">
      <div className="amb-glow" style={{ background: `radial-gradient(40% 40% at 30% 50%, ${s.hex}55, transparent 70%)` }} aria-hidden />
      <div className="wrap relative py-[clamp(64px,9vw,130px)] grid gap-10 md:grid-cols-[1fr_1.05fr] items-center">
        <div ref={stage} className="amb-stage" data-reveal="frame">
          {SWATCHES.map((w, k) =>
            loaded.has(k) ? (
              <img key={w.img} {...photo(w.img, "(max-width: 768px) 92vw, 46vw")} alt={`${w.car} me dritë ambienti ${w.name.toLowerCase()}, punë e Auto Hoxha`} className={k === i ? "on" : ""} loading="lazy" />
            ) : null,
          )}
          <span className="absolute left-4 bottom-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[.05em]">{s.car}</span>
        </div>

        <div>
          <p className="eyebrow text-white/70" data-reveal>Shërbimi më i kërkuar</p>
          <h2 id="amb-title" className="display h-sec mt-4" data-reveal>
            220 ngjyra.
            <br />
            Një çmim, me montim.
          </h2>
          <div className="flex items-center gap-2.5 mt-7" role="group" aria-label="Ngjyrat" data-reveal>
            {SWATCHES.map((w, k) => (
              <button key={w.hex} className="swatch" style={{ background: w.hex, boxShadow: k === i ? `0 0 24px ${w.hex}` : undefined }} aria-pressed={k === i} aria-label={w.name} onClick={() => pick(k)} />
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-3" data-reveal>
            <span className="display text-[clamp(34px,3.6vw,50px)]">{lek(p.price!.lek)}</span>
            <span className="font-mono text-white/60">kit + montim</span>
          </div>
          <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-white/85" data-reveal>
            {p.details.map((d) => (
              <li key={d} className="flex gap-2.5">
                <span className="mt-[9px] w-1.5 h-1.5 rounded-full flex-none" style={{ background: s.hex }} />
                {d}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3" data-reveal>
            <button className="btn btn-white" onClick={() => openOrder({ product: p.slug, mode: "montim" })}>
              <Wrench /> Rezervo montimin
            </button>
            <Link className="btn btn-ghost-white" href={`/katalogu/${p.slug}/`}>
              Çfarë përfshin <Arrow />
            </Link>
          </div>
          <p className="mt-6 flex items-center gap-2 text-white/60 text-[14px]" data-reveal>
            <Shield width={18} /> Garanci e përhershme
          </p>
        </div>
      </div>
    </section>
  );
}
