import Link from "next/link";
import Hero from "@/components/home/Hero";
import AmbientSpot from "@/components/home/AmbientSpot";
import ProductCard from "@/components/ProductCard";
import BeforeAfter from "@/components/BeforeAfter";
import MapCard from "@/components/MapCard";
import Photo from "@/components/Photo";
import Mosaic from "@/components/Mosaic";
import Ph from "@/components/Ph";
import { ServicePrice } from "@/components/Price";
import OrderButton from "@/components/OrderButton";
import CarLogo from "@/components/CarLogo";
import CarButton from "@/components/CarButton";
import { Arrow, Box, Clock, Phone, Pin, Shield, Truck, WhatsApp, Wrench } from "@/components/Icons";
import { CATEGORIES, MAKES, PRODUCTS, PROJECTS, SERVICES, SITE, fits, fromPrice, lek } from "@/lib/data";
import { asset } from "@/lib/asset";
import { directionsLink, telLink, waLink } from "@/lib/order";

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.featured);
  const pairs = PROJECTS.filter((p) => p.featured && p.before && p.slug !== "moto-karbon-9d");

  return (
    <>
      <Hero />

      {/* ---------- by category ---------- */}
      <section className="wrap pt-[clamp(40px,5vw,72px)]" aria-labelledby="cats-title">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <h2 id="cats-title" className="display text-[clamp(24px,2.4vw,32px)]" data-reveal>
            Shiko të gjitha produktet
          </h2>
          <Link className="text-[14px] font-semibold text-ink-2 hover:text-ink inline-flex items-center gap-1.5" href="/katalogu/">
            Gjithë katalogu <Arrow width={16} height={16} />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 sm:gap-2">
          {CATEGORIES.map((c) => {
            const from = fromPrice(PRODUCTS.filter((p) => p.category === c.slug));
            return (
              <Link key={c.slug} href={`/katalogu/${c.slug}/`} className="cat-tile" data-reveal="pop">
                <img src={asset(`/img/${c.image}-xs.webp`)} alt="" width={88} height={88} loading="lazy" />
                <b>{c.name}</b>
                {from && (
                  <small>
                    Duke filluar nga <em>{lek(from)}</em>
                  </small>
                )}
              </Link>
            );
          })}
          <Link href="/punishtja/" className="cat-tile" data-reveal="pop">
            <img src={asset("/img/carbon-9d-xs.webp")} alt="" width={88} height={88} loading="lazy" />
            <b>Punishtja</b>
            <small>Montim, karbon, fenerë</small>
          </Link>
        </div>
      </section>

      {/* ---------- why us: icon row ---------- */}
      <section className="wrap pt-8" aria-label="Pse Auto Hoxha">
        <ul className="trust">
          {[
            { i: <Truck width={24} />, t: "Dërgesa 24–48h", d: "Në gjithë Shqipërinë" },
            { i: <Wrench width={24} />, t: "Montim në punishte", d: "Pranë stacionit, Elbasan" },
            { i: <Shield width={24} />, t: "Garanci", d: "Dritë ambienti: e përhershme" },
            { i: <WhatsApp width={24} />, t: "Porosi në WhatsApp", d: "Pa formularë, pa regjistrim" },
          ].map((x) => (
            <li key={x.t} data-reveal>
              <span className="ic">{x.i}</span>
              <span>
                <b>{x.t}</b>
                <small>{x.d}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- by make ---------- */}
      <section className="wrap pt-[clamp(36px,4vw,56px)]" aria-labelledby="make-title">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 id="make-title" className="eyebrow red text-ink-2" data-reveal="eyebrow">Pjesë për makinën tënde</h2>
          <CarButton className="text-[14px] font-semibold text-ink-2 hover:text-ink inline-flex items-center gap-2 whitespace-nowrap [&_svg]:w-5 [&_svg]:h-5 [&_svg]:flex-none" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4">
          {MAKES.map((m) => (
            <Link key={m.slug} href={`/katalogu/?makina=${m.slug}`} className="make-tile" data-reveal="pop">
              <CarLogo make={m.slug} size={34} />
              <span className="min-w-0">
                <b>
                  <span className="md:hidden">{m.name.split("-")[0]}</span>
                  <span className="hidden md:inline">{m.name}</span>
                </b>
                <span className="n">{PRODUCTS.filter((p) => fits(p, m.slug)).length} pjesë</span>
              </span>
              <Arrow width={20} height={20} className="ml-auto flex-none hidden md:block text-ink-3" />
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- most wanted ---------- */}
      <section className="pt-[clamp(56px,6.5vw,96px)] pb-[clamp(64px,8vw,120px)]" aria-labelledby="top-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-9">
            <div>
              <p className="eyebrow red text-ink-2" data-reveal>Nga katalogu</p>
              <h2 id="top-title" className="display h-sec mt-3" data-reveal>Më të kërkuarat</h2>
            </div>
            <Link className="btn btn-line btn-sm" href="/katalogu/" data-reveal>
              Gjithë katalogu <Arrow />
            </Link>
          </div>
          <div className="scroller bleed snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:mx-0 md:px-0 !gap-4 pb-2">
            {featured.map((p) => (
              <div key={p.slug} className="snap-start flex-none w-[78vw] max-w-[340px] md:w-auto md:max-w-none">
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <AmbientSpot />

      {/* ---------- workshop ---------- */}
      <section className="py-[clamp(64px,8vw,120px)] bg-bone" aria-labelledby="ws-title">
        <div className="wrap">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr] items-end mb-10">
            <div>
              <p className="eyebrow red text-ink-2" data-reveal>Punishtja</p>
              <h2 id="ws-title" className="display h-sec mt-3" data-reveal>
                Disa nga punët tona
              </h2>
            </div>
            <p className="lead text-ink-2 max-w-[46ch]" data-reveal>
              Pjesët që merr te ne i montojmë te punishtja jonë, pranë stacionit të trenit në Elbasan. Edhe veshjet me karbon, errësimin dhe rregullimin e fenerëve i bëjmë ne.
            </p>
          </div>
          <div className="scroller bleed snap-x snap-mandatory !gap-3 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:!gap-4 sm:overflow-visible sm:mx-0 sm:px-0">
            {SERVICES.map((s, k) => (
              <Link key={s.slug} href={`/punishtja/#${s.slug}`} className="card group snap-start flex-none w-[84vw] max-w-[380px] sm:w-auto sm:max-w-none" data-reveal>
                <div className="card-img !aspect-[3/2]">
                  {s.images.length ? (
                    <Mosaic images={s.images} alt={s.name} />
                  ) : (
                    <div className="w-full h-full red-band grid place-items-center">
                      <Wrench width={54} height={54} className="opacity-80" />
                    </div>
                  )}
                  <span className="card-badge">{String(k + 1).padStart(2, "0")}</span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="display h-card">{s.name}</h3>
                  <p className="text-ink-2 text-[15px] mt-2 line-clamp-2">{s.summary}</p>
                  <p className="mt-auto pt-3 font-semibold text-[15px]">
                    <ServicePrice s={s} />
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3" data-reveal>
            <OrderButton className="btn btn-red" req={{ booking: true }}>
              <Wrench /> Rezervo takimin
            </OrderButton>
            <Link className="btn btn-line" href="/punishtja/">
              Shiko punishten <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- before / after ---------- */}
      <section className="py-[clamp(64px,8vw,120px)]" aria-labelledby="ba-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_1fr] items-start">
          <div data-reveal="frame">
            <BeforeAfter before="moto-before" after="moto-after" alt="plastikat e motorit, nga portokalli në karbon 9D" ratio="4 / 4.2" />
            <p className="mt-3 text-[14px] text-ink-2">Tërhiq vijën. Plastikat e një motori, nga portokalli në karbon 9D.</p>
          </div>
          <div>
            <p className="eyebrow red text-ink-2" data-reveal>Punët tona</p>
            <h2 id="ba-title" className="display h-sec mt-3" data-reveal>
              Para dhe pas.
            </h2>
            <p className="lead text-ink-2 mt-4 max-w-[42ch]" data-reveal>
              Të gjitha fotot janë punë të vërteta nga punishtja, të marra nga Instagrami ynë.
            </p>
            <div className="grid gap-4 mt-8">
              {pairs.map((p) => (
                <Link key={p.slug} href={`/punet/#${p.slug}`} className="card !flex-row items-stretch" data-reveal>
                  <div className="grid grid-cols-2 w-[52%] flex-none">
                    <div className="relative aspect-square overflow-hidden bg-mist">
                      <Photo name={p.before![0]} alt={`${p.car}, pjesa`} sizes="25vw" className="w-full h-full object-cover" />
                    </div>
                    <div className="relative aspect-square overflow-hidden bg-mist">
                      <Photo name={p.after[0]} alt={`${p.car}, e montuar`} sizes="25vw" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="p-4 flex flex-col justify-center">
                    <p className="font-mono text-[11px] uppercase tracking-[.05em] text-ink-2">{p.car}</p>
                    <h3 className="display text-[18px] leading-[1.15] mt-1.5">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
            <Link className="btn btn-line mt-8" href="/punet/" data-reveal>
              Të gjitha punët <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- how to order ---------- */}
      <section className="red-band on-red py-[clamp(64px,8vw,120px)]" aria-labelledby="how-title">
        <div className="wrap">
          <p className="eyebrow text-white/75" data-reveal>Si porosit</p>
          <h2 id="how-title" className="display h-sec mt-3 max-w-[16ch]" data-reveal>
            Tre hapa, pa formularë.
          </h2>
          <ol className="grid gap-4 md:grid-cols-3 mt-10">
            {[
              { t: "Zgjidh pjesën", d: "Gjeje në katalog. Zgjidh makinën tënde dhe të tregojmë vetëm ato që i shkojnë.", i: <Arrow width={26} /> },
              { t: "Na shkruaj në WhatsApp", d: "Shtyp “Porosit”. Mesazhi me pjesën, çmimin dhe makinën shkruhet vetë.", i: <WhatsApp width={26} /> },
              { t: "Montim ose postë", d: "E montojmë te punishtja në Elbasan, ose ta dërgojmë kudo në Shqipëri.", i: <Box width={26} /> },
            ].map((s, k) => (
              <li key={s.t} className="rounded-[var(--radius)] bg-white/10 border border-white/15 p-6" data-reveal="card">
                <div className="flex items-center justify-between">
                  <span className="display text-[56px] leading-none text-white/90">{k + 1}</span>
                  <span className="w-12 h-12 rounded-full bg-white text-crimson grid place-items-center">{s.i}</span>
                </div>
                <h3 className="display text-[22px] mt-6">{s.t}</h3>
                <p className="text-white/80 mt-2">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-3" data-reveal>
            <Link className="btn btn-white" href="/katalogu/">
              Shiko katalogun <Arrow />
            </Link>
            <Link className="btn btn-ghost-white" href="/si-porosit/">
              Pagesa dhe dërgesa
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- find us ---------- */}
      <section className="py-[clamp(64px,8vw,120px)]" aria-labelledby="find-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1.25fr_1fr] items-center">
          <div data-reveal="frame">
            <MapCard />
          </div>
          <div>
            <p className="eyebrow red text-ink-2" data-reveal>Na gjeni</p>
            <h2 id="find-title" className="display h-sec mt-3" data-reveal>
              Pranë stacionit të trenit, Elbasan.
            </h2>
            <ul className="mt-7 grid gap-4 text-[16px]">
              <li className="flex gap-3" data-reveal>
                <Pin width={22} className="text-crimson flex-none mt-0.5" />
                <span>
                  {SITE.landmark}, {SITE.city}
                  <br />
                  <span className="text-ink-2 text-[14px]">
                    <Ph note="Rruga sipas OpenStreetMap, pa konfirmuar">{SITE.street.value}</Ph>
                  </span>
                </span>
              </li>
              <li className="flex gap-3" data-reveal>
                <Clock width={22} className="text-crimson flex-none mt-0.5" />
                <Ph note="Orari i punës nuk është publikuar">Orari: së shpejti</Ph>
              </li>
              <li className="flex gap-3" data-reveal>
                <Phone width={22} className="text-crimson flex-none mt-0.5" />
                <a className="font-semibold underline underline-offset-4" href={telLink}>
                  {SITE.phone}
                </a>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3" data-reveal>
              <a className="btn btn-red" href={directionsLink} target="_blank" rel="noopener">
                <Pin /> Udhëzime
              </a>
              <a className="btn btn-line" href={waLink()} target="_blank" rel="noopener">
                <WhatsApp /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
