"use client";

import { useRef, useState } from "react";
import { photo, asset } from "@/lib/asset";

/** Swipe on phones (scroll-snap), thumbnails on bigger screens. */
export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  if (!images.length) {
    return (
      <div className="rounded-[var(--radius)] overflow-hidden aspect-[4/3.6] ph-box">
        <div className="no-photo">Foto së shpejti</div>
      </div>
    );
  }

  const go = (k: number) => {
    const el = strip.current!;
    el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={strip}
        className="strip rounded-[var(--radius)] bg-mist aspect-[4/3.6]"
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {images.map((n, k) => (
          <div key={n} className="relative h-full">
            <img {...photo(n, "(max-width: 900px) 100vw, 55vw")} alt={`${alt}, foto ${k + 1}`} loading={k ? "lazy" : "eager"} fetchPriority={k ? undefined : "high"} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="scroller gap-2 mt-3">
          {images.map((n, k) => (
            <button key={n} onClick={() => go(k)} aria-label={`Foto ${k + 1}`} aria-current={i === k} className={`w-16 h-16 md:w-[72px] md:h-[72px] rounded-[14px] overflow-hidden flex-none border-2 transition-colors ${i === k ? "border-crimson" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <img src={asset(`/img/${n}-xs.webp`)} alt="" width={72} height={72} className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
