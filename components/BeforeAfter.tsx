"use client";

import { useEffect, useRef } from "react";
import { photo } from "@/lib/asset";
import { Swap } from "@/components/Icons";
import { gsap, prefersReducedMotion } from "@/lib/motion";

/*
  Drag to compare. The reveal is two opposite translateX moves (outer and inner box),
  not clip-path, so it stays smooth on phones. Keyboard: arrow keys.
*/
export default function BeforeAfter({ before, after, alt, ratio = "4 / 5", sizes = "(max-width: 768px) 92vw, 50vw" }: { before: string; after: string; alt: string; ratio?: string; sizes?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const pos = useRef(0.5);
  const touched = useRef(false);
  const demo = useRef<gsap.core.Timeline | null>(null);
  const grab = () => {
    touched.current = true;
    demo.current?.kill();
  };

  const set = (p: number) => {
    if (!box.current || !clip.current || !inner.current || !handle.current) return; // left the page
    p = Math.min(1, Math.max(0, p));
    pos.current = p;
    const w = box.current.clientWidth;
    clip.current.style.transform = `translateX(${p * w}px)`;
    inner.current.style.transform = `translateX(${-p * w}px)`;
    handle.current.style.transform = `translateX(${p * w}px)`;
    box.current.setAttribute("aria-valuenow", String(Math.round(p * 100)));
  };

  useEffect(() => {
    set(0.5);
    const ro = new ResizeObserver(() => set(pos.current));
    ro.observe(box.current!);
    // the first time it is well in view, the handle sweeps once to show it can be dragged
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || touched.current || prefersReducedMotion()) return;
        io.disconnect();
        const o = { p: pos.current };
        demo.current = gsap
          .timeline({ delay: 1, onUpdate: () => set(o.p) })
          .to(o, { p: 0.16, duration: 0.95, ease: "power2.inOut" })
          .to(o, { p: 0.84, duration: 1.2, ease: "power2.inOut" })
          .to(o, { p: 0.5, duration: 0.85, ease: "power2.inOut" });
      },
      { threshold: 0.6 },
    );
    io.observe(box.current!);
    return () => {
      ro.disconnect();
      io.disconnect();
      demo.current?.kill();
    };
  }, []);

  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    set((e.clientX - r.left) / r.width);
  };

  return (
    <div
      ref={box}
      className="ba cursor-ew-resize"
      style={{ aspectRatio: ratio }}
      role="slider"
      tabIndex={0}
      aria-label={`Para dhe pas: ${alt}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      onPointerDown={(e) => {
        grab();
        (e.target as Element).setPointerCapture?.(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.buttons && move(e)}
      onKeyDown={(e) => {
        grab();
        if (e.key === "ArrowLeft") set(pos.current - 0.05);
        if (e.key === "ArrowRight") set(pos.current + 0.05);
      }}
    >
      {/* "before" fills the box; "after" sits on top, visible right of the handle */}
      <img {...photo(before, sizes)} alt={`Para: ${alt}`} loading="lazy" />
      <div ref={clip} className="after-clip">
        <div ref={inner}>
          <img {...photo(after, sizes)} alt={`Pas: ${alt}`} loading="lazy" />
        </div>
      </div>
      <span className="lbl r">Pas</span>
      <span className="lbl l">Para</span>
      <div ref={handle} className="handle" aria-hidden>
        <span className="knob">
          <Swap width={24} />
        </span>
      </div>
    </div>
  );
}
