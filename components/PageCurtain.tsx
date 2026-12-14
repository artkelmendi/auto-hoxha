"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { asset } from "@/lib/asset";
import { holdReveals, releaseReveals, prefersReducedMotion } from "@/lib/motion";

/*
  Page change: a crimson curtain with the LED ring and the logo rises over the page, the link
  then navigates as usual, and once the new page is in, the curtain lifts away while the new
  page's reveals start. The curtain moves with CSS keyframes (GPU), so it stays smooth while
  React renders the next page. Links to the same page, new tabs and outside links are left alone.
*/
const trim = (p: string) => p.replace(/\/+$/, "") || "/";
// run once when the panel's own animation ends (not the logo or LED animations inside it)
const onPanelEnd = (panel: Element, fn: () => void) => {
  const h = (e: Event) => {
    if (e.target !== panel) return;
    panel.removeEventListener("animationend", h);
    fn();
  };
  panel.addEventListener("animationend", h);
};

export default function PageCurtain() {
  const path = usePathname();
  const el = useRef<HTMLDivElement>(null);
  const down = useRef(false);

  useEffect(() => {
    const curtain = el.current!;
    let fallback = 0;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      if (a.dataset.go) {
        delete a.dataset.go; // our own replay of the click: let next/link navigate
        return;
      }
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || trim(url.pathname) === trim(location.pathname)) return;
      // shopping inside the catalogue stays instant, like any shop: no curtain between its pages
      if (url.pathname.includes("/katalogu/") && location.pathname.includes("/katalogu/")) return;
      if (prefersReducedMotion() || down.current) return;

      e.preventDefault();
      down.current = true;
      holdReveals();
      curtain.classList.remove("is-leaving");
      curtain.classList.add("is-on", "is-covering");
      const go = () => {
        a.dataset.go = "1";
        a.click();
      };
      onPanelEnd(curtain.querySelector(".curtain-panel")!, go);
      // if the page never changes (offline, error), lift the curtain anyway
      clearTimeout(fallback);
      fallback = window.setTimeout(() => down.current && lift(), 5000);
    };

    const lift = () => {
      down.current = false;
      curtain.classList.remove("is-covering");
      curtain.classList.add("is-leaving");
      releaseReveals();
      onPanelEnd(curtain.querySelector(".curtain-panel")!, () => curtain.classList.remove("is-on", "is-leaving"));
    };
    (curtain as HTMLDivElement & { lift?: () => void }).lift = lift;

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(fallback);
    };
  }, []);

  // the new page is in: wait one frame for it to paint, then lift
  useEffect(() => {
    if (!down.current) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => (el.current as HTMLDivElement & { lift?: () => void })?.lift?.()));
    return () => cancelAnimationFrame(id);
  }, [path]);

  return (
    <div ref={el} className="curtain" aria-hidden>
      <div className="curtain-panel">
        <div className="curtain-mark">
          <div className="led led-rgb">
            <i className="led-glow" />
            <i className="led-strip" />
          </div>
          <span className="logo-chip curtain-logo">
            <img src={asset("/brand/auto-hoxha-logo.svg")} alt="" width={74} height={74} />
          </span>
        </div>
      </div>
    </div>
  );
}
