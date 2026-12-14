import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import BeforeAfter from "@/components/BeforeAfter";
import Gallery from "@/components/Gallery";
import { Instagram } from "@/components/Icons";
import { SITE } from "@/lib/data";

export const metadata: Metadata = {
  title: "Punët tona",
  description: "Para dhe pas: dritë ambienti, veshje karbon dhe piano black, difuzorë, fenerë R-Line. Punë të vërteta nga punishtja e Auto Hoxha në Elbasan.",
};

export default function Projects() {
  return (
    <>
      <PageHead
        crumbs={[{ href: "/punet/", label: "Punët tona" }]}
        title="Punët tona"
        lead="Punë të vërteta nga punishtja, të marra nga Instagrami ynë. Rrëshqit fotot ose tërhiq vijën për të parë para dhe pas."
      />
      <section className="wrap py-[clamp(48px,6vw,90px)] grid gap-8 lg:grid-cols-[1.15fr_1fr] items-center">
        <div data-reveal="frame">
          <BeforeAfter before="moto-before" after="moto-after" alt="plastikat e motorit, nga portokalli në karbon 9D" ratio="4 / 4" />
        </div>
        <div>
          <p className="eyebrow red text-ink-2" data-reveal>Veshje karbon 9D</p>
          <h2 className="display h-sec mt-3" data-reveal>Nga portokalli në karbon.</h2>
          <p className="lead text-ink-2 mt-4 max-w-[44ch]" data-reveal>
            Plastikat e një motori, të veshura me karbon 9D te punishtja. E njëjta veshje bëhet edhe për brendësinë e makinës, shiritat e kromit dhe shinat e tavanit.
          </p>
          <Link className="btn btn-line mt-7" href="/punishtja/#veshje-karbon" data-reveal>
            Veshjet me karbon
          </Link>
        </div>
      </section>
      <section className="wrap pb-[clamp(56px,7vw,110px)]">
        <h2 className="display h-sec mb-6">Të gjitha punët</h2>
        <Gallery />
        <div className="mt-12 rounded-[var(--radius)] bg-bone p-7 md:p-10 flex flex-wrap items-center justify-between gap-5">
          <p className="display text-[24px] max-w-[26ch]">Më shumë punë dhe video në Instagram dhe TikTok.</p>
          <a className="btn btn-ink" href={SITE.instagram} target="_blank" rel="noopener">
            <Instagram /> {SITE.handle}
          </a>
        </div>
      </section>
    </>
  );
}
