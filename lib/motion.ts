"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/* shared Lenis instance: mouse/trackpad only, phones scroll natively */
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

export function lockScroll(lock: boolean) {
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle("is-locked", lock);
}

/* while the page-change curtain is down, scroll reveals of the new page wait for it to lift */
let curtain: Promise<void> | null = null;
let lift: (() => void) | null = null;
export const holdReveals = () => {
  if (!curtain) curtain = new Promise((r) => (lift = r));
};
export const releaseReveals = () => {
  lift?.();
  curtain = lift = null;
};
export const revealsReady = () => curtain ?? Promise.resolve();

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
