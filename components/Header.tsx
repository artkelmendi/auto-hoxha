"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/components/nav";
import { WhatsApp, Close, Phone, Instagram, TikTok, Search, Pin, Truck, Wrench } from "@/components/Icons";
import CarButton from "@/components/CarButton";
import { asset } from "@/lib/asset";
import { SITE } from "@/lib/data";
import { waLink, telLink } from "@/lib/order";
import { lockScroll } from "@/lib/motion";

export default function Header() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const setOpen = (v: boolean) => setOpenAt(v ? path : null);
  const last = useRef(0);

  /*
    Solid bar after the first bit of scroll. It hides only after a real scroll down (160 px in one go,
    past the first screen), comes back after a 60 px scroll up, and slides back in on its own
    once the visitor stops scrolling for a moment.
  */
  // the hero fills exactly the screen under the header: tell the CSS how tall the header is
  const noteRef = useRef<HTMLParagraphElement>(null);
  const headRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const set = () => document.documentElement.style.setProperty("--head", `${(noteRef.current?.offsetHeight ?? 0) + (headRef.current?.offsetHeight ?? 0)}px`);
    set();
    const ro = new ResizeObserver(set);
    if (noteRef.current) ro.observe(noteRef.current);
    if (headRef.current) ro.observe(headRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let anchor = window.scrollY; // where the current scroll direction started
    let dir = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setSolid(y > 24);
        const d = Math.sign(y - last.current);
        if (d && d !== dir) {
          dir = d;
          anchor = last.current;
        }
        if (y < 600) setHidden(false);
        else if (dir > 0 && y - anchor > 160) setHidden(true);
        else if (dir < 0 && anchor - y > 60) setHidden(false);
        last.current = y;
        clearTimeout(idle);
        idle = setTimeout(() => setHidden(false), 1100);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const router = useRouter();
  const active = (href: string) => path === href || (href !== "/" && path.startsWith(href));

  const go = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/katalogu/?q=${encodeURIComponent(q)}` : "/katalogu/");
  };
  const search = (
    <form className="h-search" role="search" onSubmit={go}>
      <Search width={18} aria-hidden />
      <input name="q" type="search" placeholder="Kërko pjesë…" aria-label="Kërko pjesë" />
    </form>
  );

  return (
    <>
      <p className="top-note" ref={noteRef}>
        <span className="inline-flex items-center gap-1.5"><Pin width={14} aria-hidden /> {SITE.landmark}, {SITE.city}</span>
        <span className="max-[640px]:hidden inline-flex items-center gap-1.5 ml-5"><Wrench width={14} aria-hidden /> Montim te punishtja jonë</span>
        <span className="max-[860px]:hidden inline-flex items-center gap-1.5 ml-5"><Truck width={14} aria-hidden /> Dërgesa 24–48h në gjithë Shqipërinë</span>
      </p>
      <header ref={headRef} className={`site-top ${solid ? "is-solid" : ""} ${hidden && !open ? "is-hidden" : ""}`}>
        <div className="wrap bar">
          <Link href="/" className="logo-chip" aria-label="Auto Aksesorë Hoxha, faqja kryesore">
            <img src={asset("/brand/auto-hoxha-logo.svg")} alt="" width={48} height={48} />
          </Link>
          <nav className="h-nav hidden min-[1100px]:flex" aria-label="Kryesore">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:block flex-1 max-w-[440px] mx-auto">{search}</div>
          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <CarButton className="h-car hidden lg:inline-flex" />
            <a className="btn btn-sm btn-red" href={waLink()} target="_blank" rel="noopener">
              <WhatsApp />
              <span className="max-[359px]:hidden">{SITE.phone}</span>
            </a>
            <button className="menu-btn min-[1100px]:hidden" aria-label="Hap menynë" aria-expanded={open} onClick={() => setOpen(true)}>
              <span>
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
        <div className="wrap md:hidden pb-2.5">{search}</div>
      </header>

      <div className={`menu-sheet on-red ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Menyja" aria-hidden={!open}>
        <div className="flex items-center justify-between">
          <Link href="/" className="logo-chip" aria-label="Faqja kryesore" tabIndex={open ? 0 : -1}>
            <img src={asset("/brand/auto-hoxha-logo.svg")} alt="" width={50} height={50} />
          </Link>
          <button className="menu-btn" aria-label="Mbyll menynë" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            <Close width={22} height={22} />
          </button>
        </div>
        <nav className="mt-8 flex flex-col" aria-label="Menyja">
          <Link className="big" href="/" tabIndex={open ? 0 : -1}>
            Kreu <small>01</small>
          </Link>
          {NAV.map((n, i) => (
            <Link key={n.href} className="big" href={n.href} tabIndex={open ? 0 : -1}>
              {n.label} <small>{String(i + 2).padStart(2, "0")}</small>
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-2.5 pt-8">
          <a className="btn btn-white btn-block" href={waLink()} target="_blank" rel="noopener" tabIndex={open ? 0 : -1}>
            <WhatsApp /> Shkruaj në WhatsApp
          </a>
          <div className="grid grid-cols-[1fr_auto_auto] gap-2.5">
            <a className="btn btn-ghost-white" href={telLink} tabIndex={open ? 0 : -1}>
              <Phone /> {SITE.phone}
            </a>
            <a className="btn btn-ghost-white !px-0 w-[54px]" href={SITE.instagram} target="_blank" rel="noopener" aria-label="Instagram" tabIndex={open ? 0 : -1}>
              <Instagram />
            </a>
            <a className="btn btn-ghost-white !px-0 w-[54px]" href={SITE.tiktok} target="_blank" rel="noopener" aria-label="TikTok" tabIndex={open ? 0 : -1}>
              <TikTok />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
