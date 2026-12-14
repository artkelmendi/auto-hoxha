"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow, Shield, Truck, Wrench } from "@/components/Icons";
import { asset, photo, img } from "@/lib/asset";
import { CATEGORIES, SITE } from "@/lib/data";
import PaintShader from "./PaintShader";
import HeroVideo from "./HeroVideo";

/*
  Hero: the logo's crimson as the whole field and three of his jobs as framed photos, like a
  showroom wall: the W205 big, the A6 and S-Class ambient-light shots as smaller prints.

  Intro (first visit to the home page only, html.intro set before first paint): the field starts
  dark, the big photo comes up out of the dark with a light sweeping across it, the prints slide in,
  then the lights come up to crimson and the words rise. CSS keyframes on transform and opacity
  only, so it runs on the GPU from the first frame, even while the page is still loading.
*/

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Hero() {
  return (
    <section className="red-band hero on-red">
      <PaintShader />
      <div className="hero-dim" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow text-white/80" data-fade style={d(0.95)}>
            {SITE.city} · {SITE.landmark.toLowerCase()}
          </p>
          <h1 className="display h-hero mt-3 mb-2.5 min-[901px]:mt-5 min-[901px]:mb-5">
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
          <div className="hero-cta mt-[18px] min-[901px]:mt-8" data-fade style={d(1.42)}>
            <Link className="btn btn-white max-[900px]:w-full" href="/katalogu/">
              Shiko katalogun <Arrow />
            </Link>
          </div>
          <ul className="hero-trust" data-fade style={d(1.55)}>
            <li>
              <Wrench width={17} /> Montim te punishtja
            </li>
            <li>
              <Shield width={17} /> Garanci
            </li>
            <li>
              <Truck width={17} /> Dërgesa 24–48h
            </li>
          </ul>
        </div>

        <div className="hero-art">
          <div className="hero-glow" aria-hidden />
          <figure className="shot shot-main">
            <HeroVideo />
            <span className="shot-sheen" aria-hidden />
          </figure>
          <i className="hero-strip" aria-hidden />
          <figure className="shot shot-a">
            <img {...photo("a6-ambient", "(max-width: 900px) 30vw, 200px")} alt="Audi A6 me dritë ambienti, punë e Auto Hoxha" />
          </figure>
          <figure className="shot shot-b">
            <img {...photo("s-class-ambient", "(max-width: 900px) 26vw, 170px")} alt="Mercedes S-Class me dritë ambienti blu, punë e Auto Hoxha" />
          </figure>
          <Link className="price-tag" href="/katalogu/ambient-light-220-ngjyra/">
            <small>Dritë ambienti</small>
            <b>13.000 Lekë</b>
            <span>me montim</span>
          </Link>
        </div>
      </div>

      <nav className="wrap pb-5 pt-1 min-[901px]:pb-7 min-[901px]:pt-4 relative z-[1]" aria-label="Kategoritë">
        <div className="hero-cats scroller bleed">
          {CATEGORIES.map((c, i) => (
            <Link key={c.slug} href={`/katalogu/${c.slug}/`} className="cat-pill" style={{ "--i": i } as CSSProperties}>
              <img src={img(c.image, "-xs")} alt="" width={34} height={34} loading="lazy" />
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
