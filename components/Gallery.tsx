"use client";

import { useState } from "react";
import { PROJECTS, PROJECT_TYPES, type Project } from "@/lib/data";
import { photo } from "@/lib/asset";

function ProjectCard({ p }: { p: Project }) {
  const imgs = [...(p.before ?? []), ...p.after];
  const [i, setI] = useState(0);
  // only the first photo loads up front; the rest once someone swipes, hovers or taps the card
  const [all, setAll] = useState(false);
  return (
    <article id={p.slug} className="card scroll-mt-28" data-reveal onPointerEnter={() => setAll(true)} onTouchStart={() => setAll(true)}>
      <div className="relative aspect-[4/4.4] bg-mist overflow-hidden">
        <div
          className="strip h-full"
          onScroll={(e) => {
            const el = e.currentTarget;
            setAll(true);
            setI(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {imgs.map((n, k) => (
            <div key={n} className="relative h-full">
              {(k === 0 || all) && (
                <img {...photo(n, "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw")} alt={`${p.car}: ${p.title}, foto ${k + 1}`} loading="lazy" className="w-full h-full object-cover" />
              )}
              {p.before && (
                <span className={`card-badge ${k < p.before.length ? "" : "red"}`}>{k < p.before.length ? "Para" : "Pas"}</span>
              )}
            </div>
          ))}
        </div>
        {imgs.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 pointer-events-none" aria-hidden>
            {imgs.map((n, k) => (
              <span key={n} className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-white" : "w-1.5 bg-white/60"}`} />
            ))}
          </div>
        )}
      </div>
      <div className="p-5">
        <p className="font-mono text-[11.5px] uppercase tracking-[.05em] text-ink-2">{p.car}</p>
        <h3 className="display h-card mt-1.5">{p.title}</h3>
        {imgs.length > 1 && <p className="text-[13px] text-ink-3 mt-2">{imgs.length} foto, rrëshqit</p>}
      </div>
    </article>
  );
}

export default function Gallery() {
  const [type, setType] = useState<string>("");
  const list = PROJECTS.filter((p) => !type || p.type === type);
  return (
    <div>
      <div className="scroller bleed" role="group" aria-label="Lloji i punës">
        <button className={`chip ${!type ? "is-on" : ""}`} aria-pressed={!type} onClick={() => setType("")}>
          Të gjitha <span className="n">{PROJECTS.length}</span>
        </button>
        {PROJECT_TYPES.map((t) => (
          <button key={t.slug} className={`chip ${type === t.slug ? "is-on" : ""}`} aria-pressed={type === t.slug} onClick={() => setType(t.slug)}>
            {t.name} <span className="n">{PROJECTS.filter((p) => p.type === t.slug).length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-7">
        {list.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      </div>
    </div>
  );
}
