"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import CarLogo from "@/components/CarLogo";
import { useLive } from "@/lib/live";
import { CATEGORIES, MAKES, PRODUCTS, carName, findSection, fits, lek, type Product } from "@/lib/data";
import { img } from "@/lib/asset";
import { useMyCar, setMyCar } from "@/lib/my-car";
import { openOrder } from "@/lib/events";
import { gsap, lockScroll, prefersReducedMotion } from "@/lib/motion";
import { Close, Search, WhatsApp } from "@/components/Icons";

/*
  Shop-style catalogue, one per section: /katalogu/ (everything), /katalogu/<category>/ and
  /katalogu/<sub-category>/. On top, tiles to go one level deeper; on the left (a sheet on phones)
  the filters: fitting included, universal parts, price range, make and model. Make/model is
  "Makina ime", so it carries over to the order message and other pages.
*/
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const SORTS = [
  { v: "rel", t: "Sipas relevancës" },
  { v: "asc", t: "Çmimi: nga më i ulëti" },
  { v: "desc", t: "Çmimi: nga më i larti" },
  { v: "az", t: "Emri: A–Z" },
];
const price = (p: Product) => p.price?.lek ?? Infinity;

export default function Catalogue({ section }: { section?: string }) {
  const params = useSearchParams();
  const car = useMyCar();
  const live = useLive(); // re-filter when the live catalogue from Supabase arrives
  const found = section ? findSection(section) : undefined;
  const cat = found?.cat;
  const sub = found?.sub;

  const [q, setQ] = useState(() => params.get("q") ?? "");
  const [montim, setMontim] = useState(false);
  const [universal, setUniversal] = useState(true);
  const [minIn, setMinIn] = useState("");
  const [maxIn, setMaxIn] = useState("");
  const [range, setRange] = useState<[number | null, number | null]>([null, null]);
  const [sort, setSort] = useState("rel");
  const [sheet, setSheet] = useState(false);

  // a shared link like ?makina=volkswagen/golf-5 sets "Makina ime" once
  useEffect(() => {
    const m = params.get("makina");
    if (m) setMyCar(m);
  }, [params]);
  // a new search from the header (?q=) replaces the one typed here
  const urlQ = params.get("q");
  const [seenQ, setSeenQ] = useState(urlQ);
  if (urlQ !== seenQ) {
    setSeenQ(urlQ);
    setQ(urlQ ?? "");
  }

  useEffect(() => {
    if (!sheet) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const inSection = useMemo(() => PRODUCTS.filter((p) => !cat || (p.category === cat.slug && (!sub || p.sub === sub.slug))),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `live` bumps when PRODUCTS is refilled
    [cat, sub, live]
  );
  const make = (car ?? "").split("/")[0];
  const model = (car ?? "").split("/")[1];

  // everything except the make/model choice, so the make and model counts stay meaningful
  const base = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return inSection.filter(
      (p) =>
        (!montim || p.price?.fitting === "included") &&
        (range[0] === null || (p.price && p.price.lek >= range[0])) &&
        (range[1] === null || (p.price && p.price.lek <= range[1])) &&
        words.every((w) => norm(`${p.name} ${p.summary}`).includes(w)),
    );
  }, [inSection, montim, range, q]);
  const fitsCar = (p: Product, key: string | null) => fits(p, key) && (universal || p.fits !== "universal");

  const list = useMemo(() => {
    const l = base.filter((p) => fitsCar(p, car));
    if (sort === "asc") l.sort((a, b) => price(a) - price(b));
    if (sort === "desc") l.sort((a, b) => (b.price?.lek ?? -1) - (a.price?.lek ?? -1));
    if (sort === "az") l.sort((a, b) => a.name.localeCompare(b.name, "sq"));
    if (sort === "rel") l.sort((a, b) => Number(b.featured) - Number(a.featured));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, car, universal, sort]);

  const prices = inSection.map((p) => p.price?.lek).filter((n): n is number => typeof n === "number");
  const lo = prices.length ? Math.min(...prices) : 0;
  const hi = prices.length ? Math.max(...prices) : 0;

  const applyRange = () => {
    const n = (s: string) => (s.trim() ? Math.max(0, parseInt(s.replace(/\D/g, ""), 10) || 0) : null);
    setRange([n(minIn), n(maxIn)]);
  };
  const clearAll = () => {
    setMontim(false);
    setUniversal(true);
    setMinIn("");
    setMaxIn("");
    setRange([null, null]);
    setQ("");
    setMyCar(null);
  };

  // the grid deals itself in again whenever the choice changes
  const grid = useRef<HTMLDivElement>(null);
  const sig = `${section}|${car}|${montim}|${universal}|${range}|${sort}`;
  useEffect(() => {
    if (!grid.current || prefersReducedMotion()) return;
    const cards = [...grid.current.children].slice(0, 12);
    const t = gsap.fromTo(cards, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.04, clearProps: "transform" });
    return () => {
      t.kill();
      gsap.set(cards, { opacity: 1, clearProps: "transform" });
    };
  }, [sig]);

  // tiles one level deeper: categories on the all-products page, sub-categories inside a category
  const tiles = cat
    ? cat.subs.map((s) => ({ href: `/katalogu/${s.slug}/`, name: s.name, image: s.image, n: PRODUCTS.filter((p) => p.sub === s.slug).length, on: sub?.slug === s.slug }))
    : CATEGORIES.map((c) => ({ href: `/katalogu/${c.slug}/`, name: c.name, image: c.image, n: PRODUCTS.filter((p) => p.category === c.slug).length, on: false }));

  const active: { t: string; off: () => void }[] = [];
  if (car) active.push({ t: carName(car), off: () => setMyCar(null) });
  if (montim) active.push({ t: "Me montim", off: () => setMontim(false) });
  if (!universal) active.push({ t: "Pa universalet", off: () => setUniversal(true) });
  if (range[0] !== null || range[1] !== null)
    active.push({ t: `${range[0] !== null ? lek(range[0]) : "0"} – ${range[1] !== null ? lek(range[1]) : "…"}`, off: () => (setRange([null, null]), setMinIn(""), setMaxIn("")) });
  if (q) active.push({ t: `“${q}”`, off: () => setQ("") });

  const panel = (
    <div className="filters">
      <label className="f-toggle">
        <span>Me montim të përfshirë</span>
        <input type="checkbox" role="switch" checked={montim} onChange={(e) => setMontim(e.target.checked)} />
      </label>
      <label className="f-toggle">
        <span>Përfshi pjesët universale</span>
        <input type="checkbox" role="switch" checked={universal} onChange={(e) => setUniversal(e.target.checked)} />
      </label>

      <Group title="Filtro sipas çmimit">
        <div className="flex items-center gap-2">
          <input className="f-input" inputMode="numeric" placeholder={String(lo)} aria-label="Çmimi nga" value={minIn} onChange={(e) => setMinIn(e.target.value)} />
          <span className="text-ink-3 text-[13px]">deri</span>
          <input className="f-input" inputMode="numeric" placeholder={String(hi)} aria-label="Çmimi deri" value={maxIn} onChange={(e) => setMaxIn(e.target.value)} />
        </div>
        <p className="text-[12.5px] text-ink-3 mt-2">
          Çmimet këtu: nga {lek(lo)} deri në {lek(hi)}
        </p>
        <button className="f-apply" onClick={applyRange}>
          Apliko
        </button>
      </Group>

      <Group title="Marka">
        <button className={`f-opt ${!make ? "is-on" : ""}`} onClick={() => setMyCar(null)}>
          <span className="f-radio" /> Të gjitha markat <span className="n">{base.filter((p) => universal || p.fits !== "universal").length}</span>
        </button>
        {MAKES.map((m) => (
          <button key={m.slug} className={`f-opt ${make === m.slug ? "is-on" : ""}`} onClick={() => setMyCar(make === m.slug && !model ? null : m.slug)}>
            <span className="f-radio" />
            <CarLogo make={m.slug} size={18} />
            {m.name}
            <span className="n">{base.filter((p) => fitsCar(p, m.slug)).length}</span>
          </button>
        ))}
      </Group>

      {make && (
        <Group title={`Modeli i ${MAKES.find((m) => m.slug === make)?.name ?? ""}`}>
          {MAKES.find((m) => m.slug === make)?.models.map((md) => {
            const key = `${make}/${md.slug}`;
            const n = base.filter((p) => fitsCar(p, key)).length;
            return (
              <button key={key} className={`f-opt ${model === md.slug ? "is-on" : ""}`} onClick={() => setMyCar(model === md.slug ? make : key)} disabled={!n && model !== md.slug}>
                <span className="f-radio" /> {md.name} <span className="n">{n}</span>
              </button>
            );
          })}
        </Group>
      )}
    </div>
  );

  return (
    <section className="wrap pb-16">
      {tiles.length > 0 && (
        <div className="scroller bleed tiles pb-1" role="list">
          {tiles.map((t) => (
            <Link key={t.href} href={t.href} className={`tile ${t.on ? "is-on" : ""}`} role="listitem" aria-current={t.on ? "page" : undefined}>
              <img src={img(t.image, "-xs")} alt="" width={44} height={44} loading="lazy" />
              <span>
                <b>{t.name}</b>
                <small>{t.n} {t.n === 1 ? "artikull" : "artikuj"}</small>
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[264px_1fr] items-start">
        <aside className="hidden lg:block sticky top-[88px]" aria-label="Filtrat">
          {panel}
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[17px] font-semibold mr-auto">
              {sub?.name ?? "Të gjitha produktet"} <span className="text-ink-3 font-normal">({list.length})</span>
            </h2>
            <label className="relative w-full sm:w-[240px] order-last sm:order-none">
              <span className="sr-only">Kërko</span>
              <Search width={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
              <input className="f-input !pl-9 !h-10" type="search" placeholder="Kërko në këtë faqe…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <select className="f-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Rendit">
              {SORTS.map((s) => (
                <option key={s.v} value={s.v}>
                  {s.t}
                </option>
              ))}
            </select>
            <button className="f-btn lg:hidden" onClick={() => setSheet(true)}>
              <svg viewBox="0 0 24 24" width={18} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="10" cy="17" r="2" />
              </svg>
              Filtro{active.length ? ` (${active.length})` : ""}
            </button>
          </div>

          {active.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              {active.map((a) => (
                <button key={a.t} className="f-chip" onClick={a.off}>
                  {a.t} <Close width={13} />
                </button>
              ))}
              <button className="text-[13px] font-semibold text-crimson underline underline-offset-4 ml-1" onClick={clearAll}>
                Pastro të gjitha
              </button>
            </div>
          )}

          {list.length ? (
            <div ref={grid} className="mt-5 grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {list.map((p) => (
                <ProductCard key={p.slug} p={p} reveal={false} sizes="(max-width: 768px) 50vw, (max-width: 1280px) 30vw, 22vw" />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[14px] border border-line bg-white p-8 md:p-12 text-center">
              <h3 className="display text-[24px]">Nuk e kemi në listë, por mund ta gjejmë.</h3>
              <p className="text-ink-2 mt-3 max-w-[46ch] mx-auto">
                Katalogu ka vetëm një pjesë të asaj që sjellim. Na shkruaj çfarë të duhet{car ? ` për ${carName(car)}` : ""} dhe të themi çmimin.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button className="btn btn-red" onClick={() => openOrder({})}>
                  <WhatsApp /> Pyet në WhatsApp
                </button>
                <button className="btn btn-line" onClick={clearAll}>
                  Pastro filtrat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* phones: the same filters in a sheet */}
      <div className={`sheet-backdrop ${sheet ? "is-open" : ""}`} onClick={() => setSheet(false)} aria-hidden />
      <div className={`sheet ${sheet ? "is-open" : ""} lg:hidden`} role="dialog" aria-modal="true" aria-label="Filtrat" aria-hidden={!sheet}>
        <div className="grab" />
        <div className="flex items-center justify-between mb-3">
          <h2 className="display text-[24px]">Filtrat</h2>
          <button className="w-10 h-10 rounded-full grid place-items-center bg-bone" aria-label="Mbyll" onClick={() => setSheet(false)}>
            <Close width={20} />
          </button>
        </div>
        {panel}
        <div className="sticky bottom-0 bg-paper pt-3 pb-4 mt-4 border-t border-line flex gap-2.5">
          <button className="btn btn-line flex-1" onClick={clearAll}>
            Pastro
          </button>
          <button className="btn btn-red flex-[2]" onClick={() => (applyRange(), setSheet(false))}>
            Shfaq {list.length} {list.length === 1 ? "artikull" : "artikuj"}
          </button>
        </div>
      </div>
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="f-group" open>
      <summary>
        {title}
        <svg viewBox="0 0 24 24" width={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="f-body">{children}</div>
    </details>
  );
}
