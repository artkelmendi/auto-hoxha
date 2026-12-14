"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { Arrow } from "@/components/Icons";
import { asset, photo } from "@/lib/asset";
import { CATEGORIES, SITE } from "@/lib/data";

/*
  Hero "E kuqja": the logo's crimson as the whole field, three of his jobs in circles, each
  ringed by an LED strip in the colours of its own light, his slogan turning around the big one.

  Intro (first visit to the home page only, html.intro set before first paint): the field starts
  dark, the LED rings flicker on like a strip being powered, the photos open out of the light,
  then the lights come up to crimson and the words rise. It is all CSS keyframes on transform and
  opacity, so it runs on the GPU from the first frame, even while the page is still loading.
*/

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

function Orb({ kind, led, children }: { kind: string; led: string; children: React.ReactNode }) {
  return (
    <div className={`orb ${kind}`}>
      <div className={`led ${led}`} aria-hidden>
        <i className="led-glow" />
        <i className="led-strip" />
      </div>
      <div className="orb-photo">{children}</div>
    </div>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  // the LED rings and the slogan only turn while the hero is on screen
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-off", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="red-band hero on-red">
      <div className="hero-dim" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow text-white/80" data-fade style={d(0.95)}>
            {SITE.city} · {SITE.landmark.toLowerCase()}
          </p>
          <h1 className="display h-hero mt-5 mb-5">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="block" data-line style={d(1.0)}>
                Aksesorë dhe montim,
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="block" data-line style={d(1.12)}>
                në një vend.
              </span>
            </span>
          </h1>
          <p className="lead text-white/85 max-w-[40ch]" data-fade style={d(1.3)}>
            Dritë ambienti, body kit, difuzorë, fenerë dhe veshje me karbon. I shesim dhe i montojmë vetë, te punishtja jonë.
          </p>
          <div className="mt-8" data-fade style={d(1.42)}>
            <Link className="btn btn-white max-[900px]:w-full" href="/katalogu/">
              Shiko katalogun <Arrow />
            </Link>
          </div>
        </div>

        <div className="hero-art">
          <Orb kind="orb-big" led="led-rgb">
            <img {...photo("w205-front", "(max-width: 900px) 72vw, 560px")} alt="Mercedes-Benz C-Class W205 me detajet në piano black, punë e Auto Hoxha" fetchPriority="high" />
          </Orb>
          <svg className="hero-ring" viewBox="0 0 200 200" aria-hidden>
            <defs>
              <path id="ring" d="M100,100 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
            </defs>
            <text>
              <textPath href="#ring" textLength="575">
                CILËSI · GARANCI · KUALITET · AUTO HOXHA ·{" "}
              </textPath>
            </text>
          </svg>
          <Orb kind="orb-a" led="led-rg">
            <img {...photo("a6-ambient", "(max-width: 900px) 30vw, 230px")} alt="Audi A6 me dritë ambienti, punë e Auto Hoxha" />
          </Orb>
          <Orb kind="orb-b" led="led-blue">
            <img {...photo("s-class-ambient", "(max-width: 900px) 24vw, 170px")} alt="Mercedes S-Class me dritë ambienti blu, punë e Auto Hoxha" />
          </Orb>
          <Link className="price-tag" href="/katalogu/ambient-light-220-ngjyra/">
            <small>Dritë ambienti</small>
            <b>13.000 Lekë</b>
            <span>me montim</span>
          </Link>
        </div>
      </div>

      <nav className="wrap pb-7 pt-4 relative z-[1]" aria-label="Kategoritë">
        <div className="hero-cats scroller bleed">
          {CATEGORIES.map((c, i) => (
            <Link key={c.slug} href={`/katalogu/${c.slug}/`} className="cat-pill" style={{ "--i": i } as CSSProperties}>
              <img src={asset(`/img/${c.image}-xs.webp`)} alt="" width={34} height={34} loading="lazy" />
              {c.name}
            </Link>
          ))}
          <Link href="/punishtja/#veshje-karbon" className="cat-pill" style={{ "--i": CATEGORIES.length } as CSSProperties}>
            <img src={asset("/img/moto-after-xs.webp")} alt="" width={34} height={34} loading="lazy" />
            Veshje karbon
          </Link>
        </div>
      </nav>
    </section>
  );
}
