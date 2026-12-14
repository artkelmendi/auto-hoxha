"use client";

import { useEffect, useState } from "react";
import { asset, img } from "@/lib/asset";

/*
  Cookie notice. "Prano të gjitha" also turns on the photo cache (public/sw.js): photos are kept on
  the device and the catalogue thumbnails load quietly in the background, so the next pages open at once.
  "Vetëm të domosdoshmet" keeps only what the site needs (your car for the filters) and removes the cache.
  The choice is kept in a cookie for a year; the footer link "Cookies" opens the notice again.
*/
const COOKIE = "ah_consent";
type Choice = "all" | "essential";
const SCOPE = asset("/") || "/";

const read = (): Choice | null => (document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(all|essential)`))?.[1] as Choice) ?? null;
const write = (c: Choice) => {
  document.cookie = `${COOKIE}=${c}; path=${SCOPE}; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
};

async function enableCache() {
  if (!("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.register(asset("/sw.js"), { scope: SCOPE });
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? "")) return;
  const sw = reg.active ?? (await navigator.serviceWorker.ready).active;
  // the product list loads only here, so it isn't part of every page's first download
  const { PRODUCTS } = await import("@/lib/data");
  const urls = PRODUCTS.filter((p) => p.images[0]).map((p) => new URL(img(p.images[0], "-sm"), location.href).href);
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500));
  idle(() => sw?.postMessage({ type: "warm", urls }));
}

async function disableCache() {
  if (!("serviceWorker" in navigator)) return;
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(regs.filter((r) => new URL(r.scope).pathname === SCOPE).map((r) => r.unregister()));
  if ("caches" in window) for (const k of await caches.keys()) if (k.startsWith("ah-media-")) await caches.delete(k);
}

/** Footer link that opens the notice again. */
export function ConsentLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("ah-consent"))} className={className}>
      Cookies
    </button>
  );
}

export default function Consent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (location.pathname.includes("/admin")) return;
    const c = read();
    if (c === "all") {
      // after load, so it never competes with the first paint
      const go = () => setTimeout(() => enableCache().catch(() => {}), 800);
      if (document.readyState === "complete") go();
      else addEventListener("load", go, { once: true });
    }
    // wait for the home intro to finish before asking
    const t = !c ? setTimeout(() => setOpen(true), document.documentElement.classList.contains("intro") ? 4200 : 1600) : undefined;
    const reopen = () => setOpen(true);
    addEventListener("ah-consent", reopen);
    return () => {
      clearTimeout(t);
      removeEventListener("ah-consent", reopen);
    };
  }, []);

  const choose = (c: Choice) => {
    write(c);
    setOpen(false);
    (c === "all" ? enableCache() : disableCache()).catch(() => {});
  };

  if (!open) return null;
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookies" className="consent">
      <div className="flex items-center gap-2.5">
        <span className="consent-ic" aria-hidden>
          <svg viewBox="0 0 24 24" width={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3.5-3A3 3 0 0 1 14 5.5 3 3 0 0 1 12 3z" />
            <circle cx="8.5" cy="11" r=".6" fill="currentColor" />
            <circle cx="12" cy="15.5" r=".6" fill="currentColor" />
            <circle cx="15.5" cy="13" r=".6" fill="currentColor" />
          </svg>
        </span>
        <b className="text-[16px]">Cookies</b>
      </div>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-2">
        Përdorim vetëm atë që i duhet faqes (makina që zgjedh për filtrat). Nëse pranon, fotot ruhen në pajisjen tënde që faqja të hapet më shpejt herën tjetër.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => choose("essential")} className="btn btn-line btn-sm">
          Vetëm të domosdoshmet
        </button>
        <button onClick={() => choose("all")} className="btn btn-red btn-sm">
          Prano të gjitha
        </button>
      </div>
    </div>
  );
}
