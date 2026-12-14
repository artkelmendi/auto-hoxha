"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, SplitText, setLenis, prefersReducedMotion, revealsReady } from "@/lib/motion";

/*
  Site-wide motion: Lenis on mouse/trackpad only (phones keep native scrolling), and every
  [data-reveal] element plays an entrance the first time it scrolls into view. The kind comes
  from data-reveal="…" or is worked out from the element:

    title    h1/h2: each line rises out of its own mask (SplitText)
    eyebrow  the small label above a title slides in from the left
    card     the card rises; a shutter slides off its photo (or each mosaic cell), which settles from a zoom
    frame    a big photo grows into place and settles from a zoom; a map pin drops in
    pop      make tiles spring up, their logo turns in like a wheel
    up       everything else rises and fades in

  Only transform and opacity are animated (GPU work), and each element animates once.
*/
const E = "expo.out";

export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    (window as unknown as { __ahOk: boolean }).__ahOk = true;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    ScrollTrigger.config({ ignoreMobileResize: true });
    const fine = window.matchMedia("(pointer: fine)").matches;
    const lenis = !prefersReducedMotion() && fine && !document.documentElement.classList.contains("lowfx") ? new Lenis({ lerp: 0.11, autoRaf: true }) : null;
    if (lenis) {
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
    }
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  // Tag the reveal elements this page starts with, before the first paint. Elements without the tag
  // appear later (the live catalogue from Supabase adds a product or card after load) and the CSS
  // shows them as they are, instead of leaving them hidden for an animation that never runs.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove("rv-on");
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => (el.dataset.rv = ""));
    root.classList.add("rv-on");
  }, [path]);

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
    const all = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (prefersReducedMotion()) {
      gsap.set(all, { opacity: 1 });
      return;
    }
    let alive = true;
    const triggers: ScrollTrigger[] = [];
    const splits: SplitText[] = [];
    // after a page change, start once the curtain begins to lift
    revealsReady().then(() => alive && start());

    function start() {
      // a bare data-reveal arrives as "true" from React: then the kind is worked out from the element
      const kindOf = (el: HTMLElement) => {
        const k = el.dataset.reveal;
        if (k && k !== "true") return k;
        return /^H[12]$/.test(el.tagName) ? "title" : el.classList.contains("card") ? "card" : el.classList.contains("eyebrow") ? "eyebrow" : "up";
      };
      const groups: Record<string, HTMLElement[]> = {};
      for (const el of all) (groups[kindOf(el)] ??= []).push(el);

      const batch = (els: HTMLElement[] | undefined, onEnter: (b: HTMLElement[]) => void) => {
        if (els?.length)
        triggers.push(
          ...ScrollTrigger.batch(els, {
            start: "top 90%",
            once: true,
            onEnter: (b) => {
              try {
                onEnter(b as HTMLElement[]);
              } catch {
                gsap.set(b, { opacity: 1, clearProps: "transform" }); // never leave a block invisible
              }
            },
          }),
        );
      };
      const done = { clearProps: "transform" };

      batch(groups.up, (b) => gsap.fromTo(b, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 1.1, ease: E, stagger: 0.08, ...done }));

      batch(groups.eyebrow, (b) => gsap.fromTo(b, { opacity: 0, x: -22 }, { opacity: 1, x: 0, duration: 1, ease: E, stagger: 0.06, ...done }));

      batch(groups.card, (b) => {
        gsap.fromTo(b, { opacity: 0, y: 80, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: E, stagger: 0.1, ...done });
        b.forEach((card, i) => {
          const cells = card.querySelectorAll<HTMLElement>(".mosaic > div");
          const wipes = cells.length ? cells : card.querySelectorAll<HTMLElement>(".card-img");
          const delay = 0.12 + i * 0.1;
          // a shutter in the card's own white slides off each photo: a GPU move, where a clip-path
          // wipe would repaint the photo on every frame
          const shutters = [...wipes].map((box) => box.appendChild(Object.assign(document.createElement("span"), { className: "shutter" })));
          gsap.fromTo(shutters, { yPercent: 0 }, { yPercent: 101, duration: 1.1, ease: "power4.inOut", delay, stagger: 0.13, onComplete: () => shutters.forEach((x) => x.remove()) });
          if (!cells.length) gsap.fromTo(card.querySelectorAll(".card-img img"), { scale: 1.35 }, { scale: 1, duration: 1.6, ease: E, delay, ...done });
        });
      });

      batch(groups.frame, (b) =>
        b.forEach((el, i) => {
          const delay = i * 0.1;
          gsap.fromTo(el, { opacity: 0, y: 50, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1.5, ease: E, delay, ...done });
          gsap.fromTo(el.querySelectorAll("img"), { scale: 1.3 }, { scale: 1, duration: 1.9, ease: E, delay, ...done });
          const pin = el.querySelector(".map-pin");
          if (pin) gsap.fromTo(pin, { y: -110, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "bounce.out", delay: delay + 0.55, ...done });
        }),
      );

      batch(groups.pop, (b) => {
        gsap.fromTo(b, { opacity: 0, y: 36, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.7)", stagger: 0.08, ...done });
        gsap.fromTo(
          b.map((x) => x.querySelector("svg")).filter(Boolean),
          { rotate: -220, scale: 0.3 },
          { rotate: 0, scale: 1, duration: 1.4, ease: E, stagger: 0.08, delay: 0.1, ...done },
        );
      });

      // titles split once the real font is in, so the lines break where they will stay
      const titles = groups.title ?? [];
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (!alive) return;
        for (const el of titles) {
          const split = SplitText.create(el, { type: "lines", mask: "lines" });
          splits.push(split);
          gsap.set(el, { opacity: 1 });
          gsap.set(split.lines, { yPercent: 115 });
          triggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: "top 90%",
              once: true,
              onEnter: () => gsap.to(split.lines, { yPercent: 0, duration: 1.15, ease: E, stagger: 0.11 }),
            }),
          );
        }
        ScrollTrigger.refresh();
      });
      requestAnimationFrame(() => alive && ScrollTrigger.refresh());
    }

    // split lines are joined again only if the width changes, so they can re-wrap
    let w = innerWidth;
    const onResize = () => {
      if (innerWidth === w) return;
      w = innerWidth;
      splits.forEach((x) => x.isSplit && gsap.getProperty(x.lines[0], "yPercent") === 0 && x.revert());
    };
    window.addEventListener("resize", onResize);

    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      triggers.forEach((t) => t.kill());
      splits.forEach((s) => s.revert());
    };
  }, [path]);

  return null;
}
